import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonFab, IonFabButton, IonIcon, IonRefresher,
  IonRefresherContent, IonSpinner, IonAlert,
  IonButton, IonButtons,
  ToastController, AlertController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  addOutline, gameControllerOutline, logOutOutline,
  trashOutline, locationOutline, calendarOutline,
  createOutline, barChartOutline
} from 'ionicons/icons';
import { EncuestaService, Encuesta } from '../../services/encuesta.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-encuestas',
  templateUrl: './encuestas.page.html',
  styleUrls: ['./encuestas.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonFab, IonFabButton, IonIcon, IonRefresher,
    IonRefresherContent, IonSpinner, IonAlert,
    IonButton, IonButtons
  ]
})
export class EncuestasPage implements OnInit {
  encuestas: Encuesta[] = [];
  cargando = true;

  constructor(
    private encuestaService: EncuestaService,
    private supabaseService: SupabaseService,
    private router: Router,
    private toastCtrl: ToastController,
    private alertCtrl: AlertController
  ) {
    addIcons({ addOutline, gameControllerOutline, logOutOutline, trashOutline, locationOutline, calendarOutline, createOutline, barChartOutline });
  }

  async ngOnInit() { await this.cargar(); }

  // ionViewWillEnter corre cada vez que se navega de vuelta a esta página
  // (ngOnInit solo corre la primera vez, por eso la imagen no aparecía al volver del form)
  async ionViewWillEnter() { await this.cargar(); }

  async cargar(event?: any) {
    this.cargando = true;
    try {
      this.encuestas = await this.encuestaService.listar();
    } catch {
      await this.toast('Error al cargar encuestas', 'danger');
    } finally {
      this.cargando = false;
      if (event) event.target.complete();
    }
  }

  verDetalle(id: number) { this.router.navigate(['/encuesta-detalle', id]); }
  nueva() { this.router.navigate(['/encuesta-form']); }
  irDashboard() { this.router.navigate(['/dashboard']); }

  editar(id: number, event: Event) {
    event.stopPropagation();
    this.router.navigate(['/encuesta-form', id]);
  }

  async confirmarEliminar(id: number, event: Event) {
    event.stopPropagation();
    const alert = await this.alertCtrl.create({
      header: 'Eliminar registro',
      message: '¿Seguro que deseas eliminar esta encuesta?',
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar', role: 'destructive',
          handler: async () => {
            try {
              await this.encuestaService.eliminar(id!);
              await this.toast('Encuesta eliminada', 'success');
              await this.cargar();
            } catch {
              await this.toast('Error al eliminar', 'danger');
            }
          }
        }
      ]
    });
    await alert.present();
  }

  async cerrarSesion() {
    const alert = await this.alertCtrl.create({
      header: 'Cerrar sesión',
      message: '¿Deseas salir de GameZone?',
      cssClass: 'dark-alert',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Salir', handler: async () => {
            await this.supabaseService.logout();
            this.router.navigateByUrl('/bienvenida', { replaceUrl: true });
          }
        }
      ]
    });
    await alert.present();
  }

  formatFecha(iso?: string): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }

  private async toast(message: string, color: string) {
    const t = await this.toastCtrl.create({ message, duration: 2500, position: 'bottom', color });
    await t.present();
  }
}