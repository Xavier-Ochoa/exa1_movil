import { Component, OnInit } from '@angular/core';
import {
  IonContent, IonInput, IonButton, IonIcon, IonSpinner
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SupabaseService } from '../../services/supabase.service';
import { LoadingController, ToastController } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { eyeOutline, eyeOffOutline, lockClosedOutline, mailOutline, gameControllerOutline, arrowBackOutline } from 'ionicons/icons';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonContent, IonInput, IonButton, IonIcon, IonSpinner
  ]
})
export class LoginPage implements OnInit {
  email = '';
  password = '';
  mensaje = '';
  tipoMensaje: 'danger' | 'success' = 'danger';
  cargando = false;
  mostrarPassword = false;
  modoRegistro = false;

  constructor(
    private supabaseService: SupabaseService,
    private router: Router,
    private route: ActivatedRoute,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    addIcons({ eyeOutline, eyeOffOutline, lockClosedOutline, mailOutline, gameControllerOutline, arrowBackOutline });
  }

  ngOnInit() {
    this.route.queryParams.subscribe(params => {
      if (params['modo'] === 'registro') {
        this.modoRegistro = true;
      }
    });
  }

  irBienvenida() {
    this.router.navigateByUrl('/bienvenida');
  }

  toggleModo() {
    this.modoRegistro = !this.modoRegistro;
    // Limpiar campos y mensaje (incluyendo tipoMensaje para no dejar estado residual)
    this.mensaje = '';
    this.tipoMensaje = 'danger';
    this.email = '';
    this.password = '';
  }

  togglePassword() { this.mostrarPassword = !this.mostrarPassword; }

  async login() {
    if (!this.email || !this.password) {
      this.mensaje = 'Por favor, completa todos los campos.';
      this.tipoMensaje = 'danger';
      return;
    }
    this.cargando = true;
    this.mensaje = '';
    const loading = await this.loadingCtrl.create({ message: 'Autenticando...', spinner: 'crescent' });
    await loading.present();

    const { error } = await this.supabaseService.login(this.email, this.password);

    if (error) {
      await loading.dismiss();
      this.cargando = false;
      this.mensaje = this.traducirError(error.message);
      this.tipoMensaje = 'danger';
      return;
    }

    // Esperar a que la sesión esté realmente activa antes de navegar (evita race condition con authGuard)
    await this.supabaseService.waitForSession();

    await loading.dismiss();
    this.cargando = false;
    await this.mostrarToast('¡Bienvenido a GameZone!', 'success');
    this.router.navigateByUrl('/encuestas', { replaceUrl: true });
  }

  async register() {
    if (!this.email || !this.password) {
      this.mensaje = 'Por favor, completa todos los campos.';
      this.tipoMensaje = 'danger';
      return;
    }
    if (this.password.length < 6) {
      this.mensaje = 'La contraseña debe tener al menos 6 caracteres.';
      this.tipoMensaje = 'danger';
      return;
    }
    this.cargando = true;
    this.mensaje = '';
    const loading = await this.loadingCtrl.create({ message: 'Creando cuenta...', spinner: 'crescent' });
    await loading.present();
    const { data, error } = await this.supabaseService.register(this.email, this.password);
    await loading.dismiss();
    this.cargando = false;
    if (error) {
      this.mensaje = this.traducirError(error.message);
      this.tipoMensaje = 'danger';
      return;
    }
    if (data.user && !data.session) {
      this.mensaje = '¡Cuenta creada! Revisa tu correo para confirmarla.';
      this.tipoMensaje = 'success';
    } else {
      await this.mostrarToast('¡Cuenta creada! Ya puedes iniciar sesión.', 'success');
      this.modoRegistro = false;
    }
  }

  private traducirError(error: string): string {
    const errores: { [key: string]: string } = {
      'Invalid login credentials': 'Credenciales incorrectas. Acceso denegado.',
      'Email not confirmed': 'Debes confirmar tu correo antes de iniciar sesión.',
      'User already registered': 'Este correo ya está registrado.',
      'Password should be at least 6 characters': 'La contraseña debe tener al menos 6 caracteres.',
      'Email rate limit exceeded': 'Demasiados intentos. Espera un momento.',
    };
    return errores[error] ?? error;
  }

  private async mostrarToast(message: string, color: string) {
    const toast = await this.toastCtrl.create({ message, duration: 3000, position: 'bottom', color });
    await toast.present();
  }
}