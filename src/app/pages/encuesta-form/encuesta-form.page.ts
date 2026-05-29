import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonItem, IonLabel, IonInput, IonButton, IonSelect,
  IonSelectOption, IonTextarea, IonIcon, IonSpinner,
  IonBackButton, IonButtons, IonBadge,
  LoadingController, ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  cameraOutline, imageOutline, locationOutline,
  checkmarkCircleOutline, gameControllerOutline, searchOutline,
  timeOutline, shieldOutline, keyOutline,
  cloudOfflineOutline, helpCircleOutline, warningOutline, alertCircleOutline,
  phonePortraitOutline
} from 'ionicons/icons';
import { EncuestaService, Encuesta } from '../../services/encuesta.service';
import { RawgService, RawgGame, RawgError } from '../../services/rawg.service';
import { SupabaseService } from '../../services/supabase.service';

@Component({
  selector: 'app-encuesta-form',
  templateUrl: './encuesta-form.page.html',
  styleUrls: ['./encuesta-form.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonItem, IonLabel, IonInput, IonButton, IonSelect,
    IonSelectOption, IonTextarea, IonIcon, IonSpinner,
    IonBackButton, IonButtons, IonBadge
  ]
})
export class EncuestaFormPage implements OnInit {

  encuesta: Encuesta = {
    alias: '', edad: '', rol: '', videojuego: '',
    plataforma: '', genero: '', comentario: '', lugar: ''
  };

  roles     = ['Estudiante', 'Docente', 'Administrativo', 'Visitante'];
  edades    = ['Menos de 12', '12-17', '18-24', '25-34', '35-44', '45 o más'];
  plataformas = ['PC', 'PlayStation 5', 'Xbox', 'Nintendo Switch', 'Móvil', 'iOS', 'Navegador'];
  generos     = ['Action', 'Adventure', 'RPG', 'Strategy', 'Shooter', 'Sports', 'Puzzle', 'Platformer', 'Arcade', 'Simulation', 'Horror', 'Other'];

  editarPlataforma = false;
  editarGenero     = false;
  editarLugar      = false;
  id?: number;
  cargando = false;
  subiendoImagen = false;
  obtenindoGPS = false;
  buscandoJuego = false;
  gpsObtenido = false;
  imagenPreview: string | null = null;

  latitud?: number;
  longitud?: number;
  juegoInfo: RawgGame | null = null;
  rawgError: RawgError | null = null;

  constructor(
    private encuestaService: EncuestaService,
    private rawgService: RawgService,
    private supabaseService: SupabaseService,
    private route: ActivatedRoute,
    private router: Router,
    private loadingCtrl: LoadingController,
    private toastCtrl: ToastController
  ) {
    addIcons({
      cameraOutline, imageOutline, locationOutline,
      checkmarkCircleOutline, gameControllerOutline, searchOutline,
      timeOutline, shieldOutline, keyOutline,
      cloudOfflineOutline, helpCircleOutline, warningOutline, alertCircleOutline,
      phonePortraitOutline
    });
  }

  async ngOnInit() {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = Number(idParam);
      const enc = await this.encuestaService.obtenerPorId(this.id);
      this.encuesta = enc;
      this.latitud = enc.latitud;
      this.longitud = enc.longitud;
      if (enc.imagen_url) this.imagenPreview = enc.imagen_url;
    }
  }

  // ── GPS ──────────────────────────────────────────────────────────────────
  async obtenerUbicacion() {
    this.obtenindoGPS = true;
    try {
      const pos = await this.encuestaService.obtenerUbicacion();
      this.latitud = pos.latitud;
      this.longitud = pos.longitud;
      this.gpsObtenido = true;
      this.encuesta.lugar = await this.geocodificarLugar(pos.latitud, pos.longitud);
      await this.toast('📍 Ubicación capturada correctamente', 'success');
    } catch (err: any) {
      const msg = this.mensajeGPS(err);
      await this.toast(msg, 'warning');
    } finally {
      this.obtenindoGPS = false;
    }
  }

  private async geocodificarLugar(lat: number, lon: number): Promise<string> {
    try {
      const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=es`;
      const resp = await fetch(url, { headers: { 'User-Agent': 'GameZoneApp/1.0' } });
      if (!resp.ok) return 'Campus EPN';
      const data = await resp.json();
      const a = data?.address ?? {};
      const partes: string[] = [];
      const sector = a.neighbourhood || a.suburb || a.quarter || a.residential || a.hamlet;
      if (sector) partes.push(sector);
      const parroquia = a.city_district || a.borough || a.town || a.village;
      if (parroquia) partes.push(parroquia);
      const ciudad = a.city || a.municipality;
      if (ciudad) partes.push(ciudad);
      if (partes.length === 0) return 'Campus EPN';
      return partes.join(', ');
    } catch {
      return 'Campus EPN';
    }
  }

  private mensajeGPS(err: any): string {
    const code = err?.code;
    if (code === 1) return 'Permiso de ubicación denegado. Actívalo en ajustes del dispositivo.';
    if (code === 2) return 'No se pudo obtener la posición GPS. Intenta al aire libre.';
    if (code === 3) return 'Tiempo de espera GPS agotado. Intenta de nuevo.';
    return 'GPS no disponible en este dispositivo o navegador.';
  }

  // ── IMAGEN ───────────────────────────────────────────────────────────────
  async seleccionarImagen(event: any) {
    const file: File = event.target.files[0];
    if (!file) return;

    const MAX_BYTES = 1 * 1024 * 1024;
    if (file.size > MAX_BYTES) {
      await this.toast('⚠️ La imagen supera 1 MB. Elige una más pequeña.', 'warning');
      event.target.value = '';
      return;
    }

    // Vista previa local inmediata (base64) — no depende de Supabase
    const reader = new FileReader();
    reader.onload = (e) => { this.imagenPreview = e.target?.result as string; };
    reader.readAsDataURL(file);

    this.subiendoImagen = true;
    try {
      const urlBase = await this.encuestaService.subirImagen(file);
      // Se agrega un timestamp a la URL para romper el caché del CDN de Supabase
      // y garantizar que la imagen nueva se vea de inmediato en la card
      this.encuesta.imagen_url = urlBase; // el ?t= ya viene incluido desde subirImagen()
      await this.toast('✅ Imagen subida correctamente', 'success');
    } catch (e: any) {
      this.encuesta.imagen_url = undefined;
      this.imagenPreview = null;
      event.target.value = '';
      const msg: string = e?.message ?? '';
      if (msg.toLowerCase().includes('quota') || msg.toLowerCase().includes('limit') || msg.toLowerCase().includes('storage')) {
        await this.toast('📦 El almacenamiento está lleno. La encuesta se guardará sin imagen.', 'warning', 4000);
      } else {
        await this.toast('❌ No se pudo subir la imagen. La encuesta se guardará sin imagen.', 'danger', 4000);
      }
    } finally {
      this.subiendoImagen = false;
    }
  }

  // ── RAWG API ─────────────────────────────────────────────────────────────
  async buscarJuego() {
    if (!this.encuesta.videojuego?.trim()) {
      await this.toast('Escribe el nombre del juego primero', 'warning');
      return;
    }
    this.buscandoJuego = true;
    this.juegoInfo = null;
    this.rawgError = null;
    const result = await this.rawgService.buscarJuego(this.encuesta.videojuego);
    if (result.error) {
      this.rawgError = result.error;
      await this.toast(`⚠️ ${result.error.mensaje}`, 'warning', 4000);
    } else {
      this.juegoInfo = result.data;
      if (result.data) {
        if (result.data.platforms?.length) {
          this.encuesta.plataforma = result.data.platforms[0].platform.name;
        }
        if (result.data.genres?.length) {
          this.encuesta.genero = result.data.genres[0].name;
        }
      }
    }
    this.buscandoJuego = false;
  }

  cerrarErrorRawg() {
    this.rawgError = null;
  }

  // ── GUARDAR ──────────────────────────────────────────────────────────────
  async guardar() {
    if (!this.encuesta.alias || !this.encuesta.edad || !this.encuesta.rol ||
        !this.encuesta.videojuego || !this.encuesta.plataforma || !this.encuesta.genero) {
      await this.toast('Completa todos los campos obligatorios (*)', 'warning');
      return;
    }
    this.cargando = true;
    const loading = await this.loadingCtrl.create({ message: 'Guardando encuesta...', spinner: 'crescent' });
    await loading.present();
    try {
      const user = this.supabaseService.getCurrentUser();
      const payload: Encuesta = {
        ...this.encuesta,
        latitud: this.latitud,
        longitud: this.longitud,
        fecha_hora: new Date().toISOString(),
        user_id: user?.id
      };
      if (this.id) {
        await this.encuestaService.actualizar(this.id, payload);
      } else {
        await this.encuestaService.crear(payload);
      }
      await loading.dismiss();
      await this.toast(this.id ? '✏️ Encuesta actualizada exitosamente' : '🎮 Encuesta registrada exitosamente', 'success');
      this.router.navigate(['/encuestas']);
    } catch (e: any) {
      await loading.dismiss();
      await this.toast('Error al guardar: ' + (e?.message ?? 'Error desconocido'), 'danger');
    } finally {
      this.cargando = false;
    }
  }

  // ── Helpers UI ───────────────────────────────────────────────────────────
  getPlatformasRawg(juego: RawgGame): string {
    if (!juego?.platforms?.length) return '';
    return juego.platforms.slice(0, 3).map((p: any) => p.platform.name).join(' · ');
  }

  getIconoError(): string {
    return this.rawgError ? this.rawgService.getIconoError(this.rawgError.codigo) : 'alert-circle-outline';
  }

  private async toast(message: string, color: string, duration = 3000) {
    const t = await this.toastCtrl.create({ message, duration, position: 'bottom', color });
    await t.present();
  }
}