import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonHeader, IonToolbar, IonTitle, IonContent,
  IonIcon, IonSpinner, IonButton, IonButtons,
  ToastController
} from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  barChartOutline, arrowBackOutline, refreshOutline,
  statsChartOutline, pieChartOutline, layersOutline,
  personOutline, trophyOutline, listOutline,
  gameControllerOutline, peopleOutline,
  phonePortraitOutline, todayOutline,
  searchOutline, closeCircleOutline
} from 'ionicons/icons';
import { EncuestaService, Encuesta } from '../../services/encuesta.service';

interface StatItem { key: string; count: number; pct: number; }

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    IonHeader, IonToolbar, IonTitle, IonContent,
    IonIcon, IonSpinner, IonButton, IonButtons
  ]
})
export class DashboardPage implements OnInit {
  encuestas: Encuesta[] = [];
  encuestasFiltradas: Encuesta[] = [];
  cargando = true;
  busqueda = '';

  // Stats
  porPlataforma: StatItem[] = [];
  porGenero: StatItem[] = [];
  porRol: StatItem[] = [];
  juegosMasRepetidos: StatItem[] = [];
  plataformasUnicas = 0;
  registrosHoy = 0;
  juegosUnicos = 0;

  constructor(
    private encuestaService: EncuestaService,
    private router: Router,
    private toastCtrl: ToastController
  ) {
    addIcons({
      barChartOutline, arrowBackOutline, refreshOutline,
      statsChartOutline, pieChartOutline, layersOutline,
      personOutline, trophyOutline, listOutline,
      gameControllerOutline, peopleOutline,
      phonePortraitOutline, todayOutline,
      searchOutline, closeCircleOutline
    });
  }

  async ngOnInit() { await this.cargar(); }

  async cargar() {
    this.cargando = true;
    try {
      this.encuestas = await this.encuestaService.listar();
      this.encuestasFiltradas = [...this.encuestas];
      this.calcularStats();
    } catch {
      const t = await this.toastCtrl.create({ message: 'Error al cargar datos', duration: 2500, color: 'danger' });
      await t.present();
    } finally {
      this.cargando = false;
    }
  }

  private calcularStats() {
    const hoy = new Date().toDateString();
    this.registrosHoy = this.encuestas.filter(e =>
      e.fecha_hora && new Date(e.fecha_hora).toDateString() === hoy
    ).length;

    this.porPlataforma = this.agrupar(this.encuestas.map(e => e.plataforma));
    this.porGenero     = this.agrupar(this.encuestas.map(e => e.genero));
    this.porRol        = this.agrupar(this.encuestas.map(e => e.rol));
    const todosJuegos = this.agrupar(this.encuestas.map(e => e.videojuego));
    this.juegosUnicos = todosJuegos.length;
    this.juegosMasRepetidos = todosJuegos.slice(0, 8);
    this.plataformasUnicas = this.porPlataforma.length;
  }

  private agrupar(valores: string[]): StatItem[] {
    const map = new Map<string, number>();
    for (const v of valores) {
      const k = v?.trim() || 'Sin dato';
      map.set(k, (map.get(k) ?? 0) + 1);
    }
    const total = valores.length || 1;
    return Array.from(map.entries())
      .map(([key, count]) => ({ key, count, pct: (count / total) * 100 }))
      .sort((a, b) => b.count - a.count);
  }

  filtrar() {
    const q = this.busqueda.toLowerCase().trim();
    if (!q) { this.encuestasFiltradas = [...this.encuestas]; return; }
    this.encuestasFiltradas = this.encuestas.filter(e =>
      [e.alias, e.videojuego, e.plataforma, e.genero, e.rol, e.lugar ?? '']
        .some(f => f?.toLowerCase().includes(q))
    );
  }

  limpiarBusqueda() {
    this.busqueda = '';
    this.filtrar();
  }

  getDonutStyle(pct: number): string {
    const colors: { [key: string]: string } = {};
    const deg = (pct / 100) * 360;
    return `background: conic-gradient(var(--accent) 0deg ${deg}deg, rgba(255,255,255,0.07) ${deg}deg 360deg)`;
  }

  verDetalle(id: number) {
    this.router.navigate(['/encuesta-detalle', id]);
  }

  volver() { this.router.navigateByUrl('/encuestas'); }

  formatFecha(iso?: string): string {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', year: 'numeric' });
  }
}
