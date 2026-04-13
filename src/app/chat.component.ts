import { ChangeDetectionStrategy, Component, signal, ViewChild, ElementRef, AfterViewChecked, inject, ViewEncapsulation } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { ChatService } from './core/services/chat.service';
import { marked } from 'marked';
import DOMPurify from 'dompurify';

interface Message {
  role: 'user' | 'bot';
  text: string;
  html?: string;
  time: string;
}

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [FormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div class="flex flex-col h-[600px] max-w-md mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
      <!-- Header -->
      <div class="bg-emerald-600 text-white p-4 flex items-center gap-3 shadow-sm z-10">
        <div class="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center backdrop-blur-sm">
          <mat-icon>restaurant</mat-icon>
        </div>
        <div>
          <h2 class="font-semibold text-lg leading-tight">Asistente Virtual</h2>
          <p class="text-emerald-100 text-xs">En línea • Responde al instante</p>
        </div>
      </div>

      <!-- Messages Area -->
      <div #scrollContainer class="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
        @for (msg of messages(); track $index) {
          <div class="flex flex-col max-w-[85%]" [class.ml-auto]="msg.role === 'user'">
            <div 
              class="p-3 shadow-sm"
              [class.bg-emerald-600]="msg.role === 'user'"
              [class.text-white]="msg.role === 'user'"
              [class.rounded-l-2xl]="msg.role === 'user'"
              [class.rounded-tr-2xl]="msg.role === 'user'"
              [class.rounded-br-sm]="msg.role === 'user'"
              
              [class.bg-white]="msg.role === 'bot'"
              [class.text-gray-800]="msg.role === 'bot'"
              [class.border]="msg.role === 'bot'"
              [class.border-gray-100]="msg.role === 'bot'"
              [class.rounded-r-2xl]="msg.role === 'bot'"
              [class.rounded-tl-2xl]="msg.role === 'bot'"
              [class.rounded-bl-sm]="msg.role === 'bot'"
            >
              @if (msg.role === 'bot' && msg.html) {
                <div class="text-sm leading-relaxed markdown-content" [innerHTML]="msg.html"></div>
              } @else {
                <p class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.text }}</p>
              }
            </div>
            <span class="text-[10px] text-gray-400 mt-1 mx-1" [class.text-right]="msg.role === 'user'">
              {{ msg.time }}
            </span>
          </div>
        }
        
        @if (isTyping()) {
          <div class="flex max-w-[85%]">
             <div class="bg-white border border-gray-100 p-4 rounded-r-2xl rounded-tl-2xl rounded-bl-sm shadow-sm flex gap-1 items-center">
                <div class="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
                <div class="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style="animation-delay: 0.1s"></div>
                <div class="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style="animation-delay: 0.2s"></div>
             </div>
          </div>
        }
      </div>

      <!-- Input Area -->
      <div class="p-4 bg-white border-t border-gray-100">
        <form (ngSubmit)="sendMessage()" class="flex items-center gap-2 bg-gray-50 rounded-full p-1 border border-gray-200 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500 transition-all">
          <input 
            type="text" 
            [(ngModel)]="inputText" 
            name="message"
            placeholder="Escribe tu mensaje aquí..." 
            class="flex-1 bg-transparent border-none focus:outline-none px-4 py-2 text-sm text-gray-700 placeholder-gray-400"
            autocomplete="off"
          >
          <button 
            type="submit" 
            [disabled]="!inputText().trim() || isTyping()"
            class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center disabled:opacity-50 disabled:bg-gray-300 transition-colors shrink-0"
          >
            <mat-icon class="text-[20px] ml-1">send</mat-icon>
          </button>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .markdown-content p { margin-bottom: 0.5em; }
    .markdown-content p:last-child { margin-bottom: 0; }
    .markdown-content ul { list-style-type: disc; padding-left: 1.5em; margin-bottom: 0.5em; }
    .markdown-content ol { list-style-type: decimal; padding-left: 1.5em; margin-bottom: 0.5em; }
    .markdown-content li { margin-bottom: 0.25em; }
    .markdown-content strong { font-weight: 600; color: #065f46; }
    .markdown-content a { color: #059669; text-decoration: underline; }
  `]
})
export class ChatComponent implements AfterViewChecked {
  @ViewChild('scrollContainer') private scrollContainer!: ElementRef;
  
  private chatService = inject(ChatService);

  messages = signal<Message[]>([
    { 
      role: 'bot', 
      text: '¡Hola! Soy tu asistente virtual. \n\nPuedes preguntarme sobre nuestro menú, horarios o información sobre alérgenos. ¿En qué te puedo ayudar hoy?', 
      html: '<p>¡Hola! Soy tu asistente virtual.</p><p>Puedes preguntarme sobre nuestro menú, horarios o información sobre alérgenos. ¿En qué te puedo ayudar hoy?</p>',
      time: this.getCurrentTime() 
    }
  ]);
  
  inputText = signal('');
  isTyping = signal(false);

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  private scrollToBottom(): void {
    try {
      this.scrollContainer.nativeElement.scrollTop = this.scrollContainer.nativeElement.scrollHeight;
    } catch(err) { }
  }

  private getCurrentTime(): string {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  async sendMessage() {
    const text = this.inputText().trim();
    if (!text) return;

    // Add user message
    const currentHistory = this.messages();
    this.messages.update(msgs => [...msgs, { role: 'user', text, time: this.getCurrentTime() }]);
    this.inputText.set('');
    this.isTyping.set(true);

    // Call Gemini API
    const botResponseText = await this.chatService.sendMessage(text, currentHistory);
    
    // Parse markdown
    const rawHtml = await marked.parse(botResponseText);
    const cleanHtml = DOMPurify.sanitize(rawHtml);

    this.messages.update(msgs => [...msgs, { 
      role: 'bot', 
      text: botResponseText, 
      html: cleanHtml,
      time: this.getCurrentTime() 
    }]);
    this.isTyping.set(false);
  }
}
