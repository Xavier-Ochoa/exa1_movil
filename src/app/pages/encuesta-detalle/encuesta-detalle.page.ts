import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonBackButton, IonButtons, IonIcon, IonSpinner, IonButton
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  locationOutline, calendarOutline, gameControllerOutline, personOutline, starOutline,
  timeOutline, shieldOutline, keyOutline,
  cloudOfflineOutline, helpCircleOutline, warningOutline, alertCircleOutline, refreshOutline
} from 'ionicons/icons';
import { EncuestaService, Encuesta } from '../../services/encuesta.service';
import { RawgService, RawgGame, RawgError } from '../../services/rawg.service';

@Component({
  selector: 'app-encuesta-detalle',
  templateUrl: './encuesta-detalle.page.html',
  styleUrls: ['./encuesta-detalle.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonBackButton, IonButtons, IonIcon, IonSpinner, IonButton
  ]
})
export class EncuestaDetallePage implements OnInit {
  encuesta?: Encuesta;
  juegoInfo?: RawgGame;
  rawgError?: RawgError;
  cargandoEncuesta = true;
  cargandoRawg = false;

  constructor(
    private route: ActivatedRoute,
    private encuestaService: EncuestaService,
    private rawgService: RawgService
  ) {
    addIcons({
      locationOutline, calendarOutline, gameControllerOutline, personOutline, starOutline,
      timeOutline, shieldOutline, keyOutline,
      cloudOfflineOutline, helpCircleOutline, warningOutline, alertCircleOutline, refreshOutline
    });
  }

  async ngOnInit() {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    try {
      this.encuesta = await this.encuestaService.obtenerPorId(id);
    } finally {
      this.cargandoEncuesta = false;
    }
    // Cargar info RAWG por separado para no bloquear la vista de la encuesta
    if (this.encuesta?.videojuego) {
      await this.cargarInfoRawg(this.encuesta.videojuego);
    }
  }

  async cargarInfoRawg(nombre: string) {
    this.cargandoRawg = true;
    this.rawgError = undefined;
    this.juegoInfo = undefined;

    const result = await this.rawgService.buscarJuego(nombre);

    if (result.error) {
      this.rawgError = result.error;
      this.cargandoRawg = false;
      return;
    }

    if (result.data) {
      // Intentar obtener detalle completo (con descripción)
      const detalle = await this.rawgService.obtenerDetalle(result.data.id);
      if (detalle.error) {
        // Detalle falló pero tenemos el resumen: usarlo igual
        this.juegoInfo = result.data;
      } else {
        this.juegoInfo = detalle.data ?? result.data;
      }
    }

    this.cargandoRawg = false;
  }

  async reintentar() {
    if (this.encuesta?.videojuego) {
      await this.cargarInfoRawg(this.encuesta.videojuego);
    }
  }

  formatFecha(iso?: string): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleString('es-MX', {
      day: '2-digit', month: 'long', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  getDescripcion(): string {
    const desc = this.juegoInfo?.description_raw;
    if (!desc) return '';
    return desc.length > 300 ? desc.slice(0, 300) + '...' : desc;
  }

  getGenres(juego: RawgGame): string {
    if (!juego?.genres?.length) return '';
    return juego.genres.map((g: any) => g.name).join(', ');
  }

  getRatingPct(juego: RawgGame): number {
    return juego?.rating ? (juego.rating / 5) * 100 : 0;
  }

  getIconoError(): string {
    return this.rawgError ? this.rawgService.getIconoError(this.rawgError.codigo) : 'alert-circle-outline';
  }
}
