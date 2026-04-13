import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AuthService } from './core/services/auth.service';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-gray-50 p-4">
      <div class="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 text-center border border-gray-100">
        <div class="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-6">
          <mat-icon class="text-[32px]">admin_panel_settings</mat-icon>
        </div>
        
        <h1 class="text-2xl font-bold text-gray-900 mb-2">Acceso Administrador</h1>
        <p class="text-gray-500 mb-8">Inicia sesión para gestionar la configuración del chatbot del restaurante.</p>
        
        <button 
          (click)="login()"
          class="w-full flex items-center justify-center gap-3 bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-6 py-3 rounded-xl font-medium transition-colors shadow-sm"
        >
          <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google" class="w-5 h-5">
          Continuar con Google
        </button>
        
        <p class="text-xs text-gray-400 mt-6">
          Solo los usuarios autorizados pueden acceder a este panel.
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private authService = inject(AuthService);

  async login() {
    try {
      await this.authService.loginWithGoogle();
    } catch (error) {
      alert('Error al iniciar sesión. Por favor, inténtalo de nuevo.');
    }
  }
}
