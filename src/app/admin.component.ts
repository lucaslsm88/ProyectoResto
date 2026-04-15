import { ChangeDetectionStrategy, Component, inject, signal, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { DatePipe } from '@angular/common';
import { FirestoreService, RestaurantSettings } from './core/services/firestore.service';
import { AuthService } from './core/services/auth.service';
import { ChatService } from './core/services/chat.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [FormsModule, MatIconModule, DatePipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex h-[800px] max-w-6xl mx-auto bg-white rounded-3xl shadow-xl overflow-hidden border border-gray-100">
      
      <!-- Sidebar -->
      <div class="w-64 bg-slate-900 text-white flex flex-col">
        <div class="p-6 border-b border-slate-800">
          <div class="flex items-center gap-3">
            <div class="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center">
              <mat-icon class="text-white text-[20px]">admin_panel_settings</mat-icon>
            </div>
            <h2 class="font-semibold text-lg">Admin Panel</h2>
          </div>
        </div>
        
        <nav class="flex-1 p-4 space-y-2">
          <button 
            (click)="activeTab.set('settings')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
            [class.bg-slate-800]="activeTab() === 'settings'"
            [class.text-emerald-400]="activeTab() === 'settings'"
            [class.text-slate-400]="activeTab() !== 'settings'"
            [class.hover:bg-slate-800/50]="activeTab() !== 'settings'"
          >
            <mat-icon class="text-[20px]">settings</mat-icon>
            Configuración
          </button>
          
          <button 
            (click)="activeTab.set('documents')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
            [class.bg-slate-800]="activeTab() === 'documents'"
            [class.text-emerald-400]="activeTab() === 'documents'"
            [class.text-slate-400]="activeTab() !== 'documents'"
            [class.hover:bg-slate-800/50]="activeTab() !== 'documents'"
          >
            <mat-icon class="text-[20px]">description</mat-icon>
            Documentos (PDF)
          </button>
          
          <button 
            (click)="activeTab.set('extra')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
            [class.bg-slate-800]="activeTab() === 'extra'"
            [class.text-emerald-400]="activeTab() === 'extra'"
            [class.text-slate-400]="activeTab() !== 'extra'"
            [class.hover:bg-slate-800/50]="activeTab() !== 'extra'"
          >
            <mat-icon class="text-[20px]">info</mat-icon>
            Info Adicional
          </button>
          
          <button 
            (click)="activeTab.set('users')"
            class="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-colors text-sm font-medium"
            [class.bg-slate-800]="activeTab() === 'users'"
            [class.text-emerald-400]="activeTab() === 'users'"
            [class.text-slate-400]="activeTab() !== 'users'"
            [class.hover:bg-slate-800/50]="activeTab() !== 'users'"
          >
            <mat-icon class="text-[20px]">group</mat-icon>
            Usuarios
          </button>
        </nav>
        
        <div class="p-4 border-t border-slate-800">
          <div class="flex items-center justify-between px-4 py-2">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full bg-slate-700 flex items-center justify-center text-sm font-bold">
                {{ auth.currentUser()?.name?.charAt(0) || 'A' }}
              </div>
              <div class="text-sm">
                <p class="font-medium truncate w-24">{{ auth.currentUser()?.name }}</p>
                <p class="text-slate-400 text-xs truncate w-24">{{ auth.currentUser()?.email }}</p>
              </div>
            </div>
            <button (click)="logout()" class="text-slate-400 hover:text-white transition-colors">
              <mat-icon class="text-[20px]">logout</mat-icon>
            </button>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <div class="flex-1 bg-gray-50 overflow-y-auto">
        <div class="p-8 max-w-3xl">
          
          @if (activeTab() === 'settings') {
            <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Configuración General</h1>
                <p class="text-gray-500 mt-1">Ajusta los datos principales que el bot utilizará para responder.</p>
              </div>
              
              <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 space-y-5">
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Nombre del Restaurante</label>
                  <input type="text" [(ngModel)]="settingsForm.name" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all">
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Enlace de Google Maps</label>
                  <p class="text-xs text-gray-500 mb-2">El bot extraerá horarios y opiniones de aquí.</p>
                  <input type="text" [(ngModel)]="settingsForm.mapsUrl" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all">
                </div>
                
                <div>
                  <label class="block text-sm font-medium text-gray-700 mb-1">Enlace del Menú (Web)</label>
                  <p class="text-xs text-gray-500 mb-2">Si tienes el menú en una web, pon el enlace aquí.</p>
                  <input type="text" [(ngModel)]="settingsForm.menuUrl" class="w-full px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all">
                </div>
                
                <div class="pt-4">
                  <button (click)="saveSettings()" [disabled]="isSaving()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2 rounded-xl font-medium transition-colors shadow-sm disabled:opacity-50">
                    {{ isSaving() ? 'Guardando...' : 'Guardar Cambios' }}
                  </button>
                </div>
              </div>
            </div>
          }
          
          @if (activeTab() === 'documents') {
            <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Documentos del Bot</h1>
                <p class="text-gray-500 mt-1">Sube los PDFs para que la IA los lea y entienda tu oferta.</p>
              </div>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Menu PDF -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center gap-4 min-h-[16rem] border-dashed border-2 border-gray-200 transition-all group relative" [class.hover:border-emerald-500]="!settingsForm.menuPdfUrl" [class.hover:bg-emerald-50/50]="!settingsForm.menuPdfUrl" [class.cursor-pointer]="!settingsForm.menuPdfUrl">
                  @if (!settingsForm.menuPdfUrl) {
                    <input type="file" accept="application/pdf" (change)="uploadPdf($event, 'menu')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                    <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <mat-icon class="text-[32px]">restaurant_menu</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-semibold text-gray-900">Subir Menú (PDF)</h3>
                      <p class="text-sm text-gray-500 mt-1">Arrastra tu archivo aquí o haz clic</p>
                    </div>
                    <button class="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 shadow-sm group-hover:border-emerald-500">Seleccionar Archivo</button>
                  } @else {
                    <div class="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center">
                      <mat-icon class="text-[32px]">check_circle</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-semibold text-gray-900">Menú Cargado</h3>
                      <p class="text-sm text-gray-500 mt-1">El menú está disponible para el bot</p>
                    </div>
                    <div class="flex flex-wrap justify-center gap-2 z-10 mt-2 w-full">
                      <button (click)="downloadMenu()" class="px-3 py-2 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-sm font-medium hover:bg-emerald-100 transition-colors flex items-center gap-1">
                        <mat-icon class="text-[18px]">download</mat-icon> Descargar
                      </button>
                      <div class="relative">
                        <input type="file" accept="application/pdf" (change)="uploadPdf($event, 'menu')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                        <button class="px-3 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1">
                          <mat-icon class="text-[18px]">upload</mat-icon> Reemplazar
                        </button>
                      </div>
                      <button (click)="deleteDocument('menu')" class="px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-1">
                        <mat-icon class="text-[18px]">delete</mat-icon> Eliminar
                      </button>
                    </div>
                  }
                </div>
                
                <!-- Allergens PDF -->
                <div class="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center gap-4 min-h-[16rem] border-dashed border-2 border-gray-200 transition-all group relative" [class.opacity-50]="isProcessingAllergens()" [class.hover:border-amber-500]="!settingsForm.allergensText" [class.hover:bg-amber-50/50]="!settingsForm.allergensText" [class.cursor-pointer]="!settingsForm.allergensText">
                  @if (isProcessingAllergens()) {
                    <div class="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <mat-icon class="animate-spin text-[32px]">autorenew</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-semibold text-gray-900">Procesando con IA...</h3>
                      <p class="text-sm text-gray-500 mt-1">Cotejando menú y alérgenos</p>
                    </div>
                  } @else if (!settingsForm.allergensText) {
                    <input type="file" accept="application/pdf" (change)="uploadPdf($event, 'allergens')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                    <div class="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
                      <mat-icon class="text-[32px]">warning</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-semibold text-gray-900">Subir Alérgenos (PDF)</h3>
                      <p class="text-sm text-gray-500 mt-1">Arrastra tu archivo aquí o haz clic</p>
                    </div>
                    <button class="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm font-medium text-gray-700 shadow-sm group-hover:border-amber-500">Seleccionar Archivo</button>
                  } @else {
                    <div class="w-16 h-16 rounded-full bg-amber-100 text-amber-600 flex items-center justify-center">
                      <mat-icon class="text-[32px]">check_circle</mat-icon>
                    </div>
                    <div>
                      <h3 class="font-semibold text-gray-900">Alérgenos Procesados</h3>
                      <p class="text-sm text-gray-500 mt-1">Guardados y listos para el bot</p>
                    </div>
                    <div class="flex flex-wrap justify-center gap-2 z-10 mt-2 w-full">
                      <button (click)="downloadAllergens()" class="px-3 py-2 bg-amber-50 text-amber-700 border border-amber-200 rounded-lg text-sm font-medium hover:bg-amber-100 transition-colors flex items-center gap-1">
                        <mat-icon class="text-[18px]">download</mat-icon> Descargar
                      </button>
                      <div class="relative">
                        <input type="file" accept="application/pdf" (change)="uploadPdf($event, 'allergens')" class="absolute inset-0 w-full h-full opacity-0 cursor-pointer">
                        <button class="px-3 py-2 bg-blue-50 text-blue-700 border border-blue-200 rounded-lg text-sm font-medium hover:bg-blue-100 transition-colors flex items-center gap-1">
                          <mat-icon class="text-[18px]">upload</mat-icon> Reemplazar
                        </button>
                      </div>
                      <button (click)="deleteDocument('allergens')" class="px-3 py-2 bg-red-50 text-red-700 border border-red-200 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors flex items-center gap-1">
                        <mat-icon class="text-[18px]">delete</mat-icon> Eliminar
                      </button>
                    </div>
                  }
                </div>
              </div>
            </div>
          }
          
          @if (activeTab() === 'extra') {
            <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div class="flex justify-between items-end">
                <div>
                  <h1 class="text-2xl font-bold text-gray-900">Información Adicional (Diaria)</h1>
                  <p class="text-gray-500 mt-1">Avisos temporales que el bot debe saber hoy.</p>
                </div>
              </div>

              <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex gap-2">
                <input type="text" [(ngModel)]="newInfoText" placeholder="Ej: Hoy no hay salmón..." class="flex-1 px-4 py-2 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 outline-none transition-all">
                <button (click)="addInfo()" [disabled]="!newInfoText.trim()" class="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl font-medium transition-colors shadow-sm flex items-center gap-2 disabled:opacity-50">
                  <mat-icon class="text-[20px]">add</mat-icon>
                  Añadir
                </button>
              </div>
              
              <div class="space-y-4">
                @for (info of firestore.dailyInfoList(); track info.id) {
                  <div class="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between">
                    <div class="flex items-center gap-4">
                      <div class="w-10 h-10 rounded-full flex items-center justify-center" [class.bg-emerald-100]="info.active" [class.text-emerald-600]="info.active" [class.bg-gray-100]="!info.active" [class.text-gray-400]="!info.active">
                        <mat-icon>{{ info.active ? 'campaign' : 'notifications_off' }}</mat-icon>
                      </div>
                      <div>
                        <p class="font-medium text-gray-900" [class.line-through]="!info.active" [class.text-gray-400]="!info.active">{{ info.text }}</p>
                        <p class="text-xs text-gray-500">{{ info.createdAt | date:'short' }}</p>
                      </div>
                    </div>
                    <div class="flex items-center gap-2">
                      <button 
                        (click)="toggleInfo(info.id!, !info.active)"
                        class="px-3 py-1.5 rounded-lg text-sm font-medium transition-colors"
                        [class.bg-gray-100]="info.active" [class.text-gray-700]="info.active" [class.hover:bg-gray-200]="info.active"
                        [class.bg-emerald-50]="!info.active" [class.text-emerald-700]="!info.active" [class.hover:bg-emerald-100]="!info.active"
                      >
                        {{ info.active ? 'Desactivar' : 'Activar' }}
                      </button>
                      <button (click)="deleteInfo(info.id!)" class="w-8 h-8 rounded-lg text-red-500 hover:bg-red-50 flex items-center justify-center transition-colors">
                        <mat-icon class="text-[20px]">delete</mat-icon>
                      </button>
                    </div>
                  </div>
                }
                @if (firestore.dailyInfoList().length === 0) {
                  <p class="text-center text-gray-500 py-8">No hay avisos registrados.</p>
                }
              </div>
            </div>
          }
          
          @if (activeTab() === 'users') {
            <div class="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div class="flex justify-between items-end">
                <div>
                  <h1 class="text-2xl font-bold text-gray-900">Gestión de Administradores</h1>
                  <p class="text-gray-500 mt-1">Controla quién tiene acceso a este panel.</p>
                </div>
              </div>
              
              <div class="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                <table class="w-full text-left border-collapse">
                  <thead>
                    <tr class="bg-gray-50 border-b border-gray-100">
                      <th class="px-6 py-4 text-sm font-medium text-gray-500">Usuario</th>
                      <th class="px-6 py-4 text-sm font-medium text-gray-500">Rol</th>
                      <th class="px-6 py-4 text-sm font-medium text-gray-500 text-right">Acciones</th>
                    </tr>
                  </thead>
                  <tbody class="divide-y divide-gray-100">
                    @for (user of firestore.usersList(); track user.uid) {
                      <tr class="hover:bg-gray-50/50 transition-colors">
                        <td class="px-6 py-4">
                          <div class="flex items-center gap-3">
                            <div class="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-sm">
                              {{ user.name.charAt(0) }}
                            </div>
                            <div>
                              <p class="font-medium text-gray-900">{{ user.name }}</p>
                              <p class="text-sm text-gray-500">{{ user.email }}</p>
                            </div>
                          </div>
                        </td>
                        <td class="px-6 py-4">
                          <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-slate-100 text-slate-800">
                            {{ user.role }}
                          </span>
                        </td>
                        <td class="px-6 py-4 text-right">
                          @if (user.uid !== auth.currentUser()?.uid) {
                            <button (click)="deleteUser(user.uid)" class="text-red-400 hover:text-red-700 transition-colors">
                              <mat-icon class="text-[20px]">delete</mat-icon>
                            </button>
                          }
                        </td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
            </div>
          }
          
        </div>
      </div>
    </div>
  `
})
export class AdminComponent {
  activeTab = signal<'settings' | 'documents' | 'extra' | 'users'>('settings');
  
  firestore = inject(FirestoreService);
  auth = inject(AuthService);
  chatService = inject(ChatService);

  settingsForm: RestaurantSettings = { name: '' };
  isSaving = signal(false);
  isProcessingAllergens = signal(false);
  newInfoText = '';

  constructor() {
    effect(() => {
      const currentSettings = this.firestore.settings();
      if (currentSettings) {
        this.settingsForm = { ...currentSettings };
      }
    });

    // Load users if admin
    this.firestore.listenToUsers();
  }

  async saveSettings() {
    this.isSaving.set(true);
    await this.firestore.updateSettings(this.settingsForm);
    this.isSaving.set(false);
  }

  async addInfo() {
    if (!this.newInfoText.trim()) return;
    await this.firestore.addDailyInfo(this.newInfoText);
    this.newInfoText = '';
  }

  async toggleInfo(id: string, active: boolean) {
    await this.firestore.toggleDailyInfo(id, active);
  }

  async deleteInfo(id: string) {
    if (confirm('¿Eliminar este aviso?')) {
      await this.firestore.deleteDailyInfo(id);
    }
  }

  async deleteUser(uid: string) {
    if (confirm('¿Eliminar este usuario administrador?')) {
      await this.firestore.deleteUser(uid);
    }
  }

  async uploadPdf(event: any, type: 'menu' | 'allergens') {
    const file = event.target.files[0];
    if (!file) return;

    // Check file size before reading (limit to ~700KB to be safe with base64 overhead)
    if (file.size > 700 * 1024) {
      alert('El archivo es demasiado grande. El tamaño máximo permitido es 700KB.');
      return;
    }

    // Convert to base64 for storage in Firestore (since we don't have Storage setup)
    // Note: Firestore has a 1MB limit per document. For a real app with large PDFs,
    // Firebase Storage is required. We use base64 here for the prototype.
    const reader = new FileReader();
    reader.onload = async () => {
      const base64 = reader.result as string;
      
      // Double check the base64 string length (1MB = 1048576 bytes)
      if (base64.length > 1000000) {
         alert('El archivo procesado es demasiado grande para la base de datos.');
         return;
      }

      if (type === 'menu') {
        this.settingsForm.menuPdfUrl = base64;
        await this.saveSettings();
      } else {
        this.isProcessingAllergens.set(true);
        try {
          const processedText = await this.chatService.processAllergens(base64, this.settingsForm.menuPdfUrl);
          this.settingsForm.allergensText = processedText;
          await this.saveSettings();
        } catch (e) {
          alert('Error al procesar los alérgenos con IA. Por favor, inténtalo de nuevo.');
        } finally {
          this.isProcessingAllergens.set(false);
        }
      }
    };
    reader.readAsDataURL(file);
  }

  async deleteDocument(type: 'menu' | 'allergens') {
    if (confirm(`¿Estás seguro de que deseas eliminar este documento?`)) {
      if (type === 'menu') {
        this.settingsForm.menuPdfUrl = '';
      } else {
        this.settingsForm.allergensText = '';
      }
      await this.saveSettings();
    }
  }

  downloadMenu() {
    if (!this.settingsForm.menuPdfUrl) return;
    const a = document.createElement('a');
    a.href = this.settingsForm.menuPdfUrl;
    a.download = 'menu.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  downloadAllergens() {
    if (!this.settingsForm.allergensText) return;
    const blob = new Blob([this.settingsForm.allergensText], { type: 'text/markdown' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'alergenos_procesados.md';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  logout() {
    this.auth.logout();
  }
}