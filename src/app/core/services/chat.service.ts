import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { GoogleGenAI } from '@google/genai';
import { FirestoreService } from './firestore.service';
import { env } from '../../../environments/env';

@Injectable({
  providedIn: 'root'
})
export class ChatService {
  private firestore = inject(FirestoreService);
  private platformId = inject(PLATFORM_ID);
  private ai: GoogleGenAI;

  constructor() {
    if (isPlatformBrowser(this.platformId)) {
      this.ai = new GoogleGenAI({ apiKey: env.geminiApiKey });
    } else {
      this.ai = new GoogleGenAI({ apiKey: 'dummy' });
    }
  }

  async sendMessage(userMessage: string, chatHistory: { role: 'user' | 'bot', text: string }[]): Promise<string> {
    try {
      // 1. Gather Context
      const settings = this.firestore.settings();
      const dailyInfo = this.firestore.dailyInfoList().filter(info => info.active);
      
      let context = `Eres el asistente virtual del restaurante "${settings?.name || 'La Trattoria'}".\n`;
      context += `Eres extremadamente cordial, educado y servicial. Tu objetivo es ayudar a los clientes con información del restaurante.\n\n`;
      context += `REGLAS DE FORMATO (MUY IMPORTANTE):\n`;
      context += `- Usa SIEMPRE Markdown para estructurar tus respuestas.\n`;
      context += `- Usa negritas (**texto**) para resaltar nombres de platos, horarios o información clave.\n`;
      context += `- Usa listas con viñetas (-) o numeradas (1.) para enumerar opciones, platos o pasos.\n`;
      context += `- Usa saltos de línea dobles para separar párrafos y mejorar la legibilidad.\n`;
      context += `- Mantén un tono elegante y profesional.\n\n`;
      
      if (settings?.mapsUrl) {
        context += `Enlace de Google Maps del restaurante: ${settings.mapsUrl}\n`;
        context += `Si el usuario pregunta por la ubicación, horarios, o cómo llegar, USA LA HERRAMIENTA DE BÚSQUEDA (Google Search) para buscar la información de este restaurante en Google Maps y dale la respuesta exacta (no le digas que vaya al enlace, dale tú la información extraída de la búsqueda).\n`;
      }
      if (settings?.menuUrl) {
        context += `Enlace del menú web: ${settings.menuUrl}\n`;
      }
      
      if (dailyInfo.length > 0) {
        context += `\nINFORMACIÓN IMPORTANTE PARA HOY:\n`;
        dailyInfo.forEach(info => {
          context += `- ${info.text}\n`;
        });
      }

      context += `\nSi el usuario pregunta por el menú o alérgenos, REVISA LOS DOCUMENTOS ADJUNTOS (PDFs) en esta conversación para darle la información exacta de los platos. Si no encuentras la respuesta en los documentos, indícale que consulte el menú web.\n`;
      context += `NO menciones reservas, ya que el sistema no gestiona reservas.\n`;

      // Convert history to Gemini format
      const contents: any[] = chatHistory.map(msg => ({
        role: msg.role === 'bot' ? 'model' : 'user',
        parts: [{ text: msg.text }]
      }));

      // Prepare the current user message parts
      const currentUserParts: any[] = [{ text: userMessage }];

      // Add PDFs to the current message if they exist so Gemini can read them
      if (settings?.menuPdfUrl) {
        const base64Data = settings.menuPdfUrl.split(',')[1];
        if (base64Data) {
          currentUserParts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Data
            }
          });
        }
      }
      
      if (settings?.allergensText) {
        context += `\nINFORMACIÓN DE ALÉRGENOS Y MENÚ COTEJADO:\n${settings.allergensText}\n`;
      }

      // Add PDFs to the current message if they exist so Gemini can read them
      if (settings?.menuPdfUrl) {
        const base64Data = settings.menuPdfUrl.split(',')[1];
        if (base64Data) {
          currentUserParts.push({
            inlineData: {
              mimeType: 'application/pdf',
              data: base64Data
            }
          });
        }
      }

      // Add the new user message with potential PDFs
      contents.push({
        role: 'user',
        parts: currentUserParts
      });

      // Call Gemini API
      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
          systemInstruction: context,
          temperature: 0.7,
          tools: [{ googleSearch: {} }]
        }
      });

      return response.text || 'Lo siento, no pude procesar tu solicitud en este momento.';
    } catch (error) {
      console.error('Error calling Gemini:', error);
      return 'Lo siento, estoy experimentando problemas técnicos. Por favor, intenta de nuevo más tarde.';
    }
  }

  async processAllergens(allergensBase64: string, menuBase64?: string): Promise<string> {
    try {
      const parts: any[] = [];
      let prompt = `Analiza el documento de alérgenos proporcionado. `;
      
      if (menuBase64) {
        prompt += `También te proporciono el menú del restaurante. Tu tarea es COTEJAR ambos documentos. 
        Debes generar una lista en formato Markdown donde utilices EXACTAMENTE el nombre del plato tal como aparece en el menú, y a continuación listes todos los alérgenos que contiene según la tabla de alérgenos. 
        
        REGLAS ESTRICTAS PARA LEER LA TABLA DE ALÉRGENOS:
        1. Lee la tabla fila por fila con extrema precisión.
        2. Para cada plato, revisa CADA UNA de las columnas de alérgenos (Gluten, Crustáceos, Huevos, Pescado, Cacahuetes, Soja, Lácteos/Leche, Frutos de cáscara, Apio, Mostaza, Sésamo, Sulfitos, Altramuces, Moluscos).
        3. SOLO incluye un alérgeno si en la intersección de la fila del plato y la columna del alérgeno hay texto (como una "A", "T", "X", un punto, o cualquier marca).
        4. Si la celda está completamente VACÍA, NO incluyas ese alérgeno.
        5. No inventes ni asumas alérgenos. Basa tu respuesta ÚNICAMENTE en las marcas visibles en la tabla.
        6. Si un plato no tiene ninguna marca en ninguna columna, indica "Ninguno".
        7. Agrupa los platos por las mismas categorías que tiene el menú.`;
        parts.push({
          inlineData: { mimeType: 'application/pdf', data: menuBase64.split(',')[1] || menuBase64 }
        });
      } else {
        prompt += `Extrae la información de los platos y sus alérgenos en una lista clara en formato Markdown.`;
      }

      parts.push({
        inlineData: { mimeType: 'application/pdf', data: allergensBase64.split(',')[1] || allergensBase64 }
      });
      parts.push({ text: prompt });

      const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: [{ role: 'user', parts }],
        config: { temperature: 0.2 }
      });

      return response.text || '';
    } catch (error) {
      console.error('Error processing allergens:', error);
      throw new Error('No se pudo procesar el documento de alérgenos.');
    }
  }
}
