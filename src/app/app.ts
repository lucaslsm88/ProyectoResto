import {ChangeDetectionStrategy, Component, signal, inject} from '@angular/core';
import {ChatComponent} from './chat.component';
import {AdminComponent} from './admin.component';
import {LoginComponent} from './login.component';
import {MatIconModule} from '@angular/material/icon';
import {AuthService} from './core/services/auth.service';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-root',
  standalone: true,
  imports: [ChatComponent, AdminComponent, LoginComponent, MatIconModule],
  template: `
    <div class="min-h-screen flex flex-col bg-gray-100">
      <!-- Top Navigation Bar (Mock Shell) -->
      <header class="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <mat-icon class="text-white text-[20px]">restaurant</mat-icon>
            </div>
            <span class="font-bold text-xl tracking-tight text-gray-900">RestoBot</span>
          </div>
          
          <div class="flex items-center gap-2 bg-gray-100 p-1 rounded-xl">
            <button 
              (click)="viewMode.set('client')"
              class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              [class.bg-white]="viewMode() === 'client'"
              [class.shadow-sm]="viewMode() === 'client'"
              [class.text-emerald-700]="viewMode() === 'client'"
              [class.text-gray-500]="viewMode() !== 'client'"
            >
              Vista Cliente (Chat)
            </button>
            <button 
              (click)="viewMode.set('admin')"
              class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
              [class.bg-white]="viewMode() === 'admin'"
              [class.shadow-sm]="viewMode() === 'admin'"
              [class.text-emerald-700]="viewMode() === 'admin'"
              [class.text-gray-500]="viewMode() !== 'admin'"
            >
              Vista Administrador
            </button>
          </div>
        </div>
      </header>

      <!-- Main Content Area -->
      <main class="flex-1 p-6 sm:p-10">
        @if (viewMode() === 'client') {
          <div class="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <app-chat></app-chat>
          </div>
        } @else {
          @if (!auth.isAuthReady()) {
            <div class="flex items-center justify-center h-64">
              <div class="w-8 h-8 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin"></div>
            </div>
          } @else if (auth.currentUser()) {
            <div class="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <app-admin></app-admin>
            </div>
          } @else {
            <div class="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <app-login></app-login>
            </div>
          }
        }
      </main>
    </div>
  `
})
export class App {
  viewMode = signal<'client' | 'admin'>('client');
  auth = inject(AuthService);
}
