import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { firstValueFrom, timeout, catchError } from 'rxjs';
import { throwError } from 'rxjs';

export interface RawgGame {
  id: number;
  name: string;
  background_image: string;
  rating: number;
  genres: { name: string }[];
  platforms: { platform: { name: string } }[];
  description_raw?: string;
  released?: string;
}

export type RawgErrorCode =
  | 'SIN_CONEXION'        // navigator.onLine = false
  | 'TIMEOUT'             // la petición tardó más de 10s
  | 'CORS'                // bloqueada por CORS (común en APK debug)
  | 'API_KEY_INVALIDA'    // 401 / 403
  | 'NO_ENCONTRADO'       // 404
  | 'SERVIDOR_CAIDO'      // 5xx
  | 'RESPUESTA_VACIA'     // 200 pero sin resultados
  | 'PARSE_ERROR'         // JSON inesperado
  | 'DESCONOCIDO';

export interface RawgError {
  codigo: RawgErrorCode;
  mensaje: string;          // mensaje amigable para el usuario
  detalle: string;          // detalle técnico para depuración
  httpStatus?: number;
}

export interface RawgResult<T> {
  data: T | null;
  error: RawgError | null;
}

@Injectable({ providedIn: 'root' })
export class RawgService {

  // ─── CONFIGURACIÓN ────────────────────────────────────────────────────────
  // Para obtener tu propia key GRATUITA: https://rawg.io/apidocs
  // Regístrate, ve a Settings → API Key y reemplaza el valor abajo.
  // La key de demo tiene un límite bajo y puede fallar en producción.
  private readonly API_KEY = 'c48c248db2ed41ffb5a8f49a0f66a2dd';
  private readonly BASE_URL = 'https://api.rawg.io/api';
  private readonly TIMEOUT_MS = 10_000; // 10 segundos
  // ──────────────────────────────────────────────────────────────────────────

  constructor(private http: HttpClient) {}

  /** Busca un juego por nombre. Siempre retorna un RawgResult, nunca lanza. */
  async buscarJuego(nombre: string): Promise<RawgResult<RawgGame>> {
    if (!nombre?.trim()) {
      return { data: null, error: this.crearError('DESCONOCIDO', 'Nombre vacío', 'El campo videojuego está vacío') };
    }

    // 1. Verificar conectividad antes de intentar
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return { data: null, error: this.crearError('SIN_CONEXION',
        'Sin conexión a internet. Verifica tu red e intenta de nuevo.',
        'navigator.onLine = false') };
    }

    const url = `${this.BASE_URL}/games?key=${this.API_KEY}&search=${encodeURIComponent(nombre.trim())}&page_size=1`;

    try {
      const res: any = await firstValueFrom(
        this.http.get(url).pipe(
          timeout(this.TIMEOUT_MS),
          catchError(err => throwError(() => err))
        )
      );

      if (!res || typeof res !== 'object') {
        return { data: null, error: this.crearError('PARSE_ERROR',
          'La API devolvió una respuesta inesperada.',
          `Tipo recibido: ${typeof res}`) };
      }

      if (!res.results || !Array.isArray(res.results) || res.results.length === 0) {
        return { data: null, error: this.crearError('RESPUESTA_VACIA',
          `No se encontró "${nombre}" en la base de datos de RAWG.`,
          `results.length = ${res.results?.length ?? 'undefined'}`) };
      }

      return { data: res.results[0] as RawgGame, error: null };

    } catch (err: any) {
      return { data: null, error: this.clasificarError(err) };
    }
  }

  /** Obtiene el detalle completo de un juego por ID. */
  async obtenerDetalle(id: number): Promise<RawgResult<RawgGame>> {
    if (!id) {
      return { data: null, error: this.crearError('DESCONOCIDO', 'ID de juego inválido', `ID recibido: ${id}`) };
    }

    const url = `${this.BASE_URL}/games/${id}?key=${this.API_KEY}`;

    try {
      const data = await firstValueFrom(
        this.http.get<RawgGame>(url).pipe(
          timeout(this.TIMEOUT_MS),
          catchError(err => throwError(() => err))
        )
      );
      return { data, error: null };
    } catch (err: any) {
      return { data: null, error: this.clasificarError(err) };
    }
  }

  // ── Clasificación de errores ─────────────────────────────────────────────

  private clasificarError(err: any): RawgError {
    // Timeout de RxJS
    if (err?.name === 'TimeoutError' || err?.message?.includes('Timeout')) {
      return this.crearError('TIMEOUT',
        'La API tardó demasiado en responder. Verifica tu conexión.',
        `Timeout después de ${this.TIMEOUT_MS}ms`);
    }

    // Error HTTP con status
    if (err instanceof HttpErrorResponse || err?.status !== undefined) {
      const status: number = err.status ?? 0;

      if (status === 0) {
        // status 0 = CORS bloqueado o red caída
        const detalle = `HTTP 0 — posible CORS, APK sin permiso INTERNET, o red caída. URL: ${err.url ?? 'desconocida'}`;
        if (typeof navigator !== 'undefined' && !navigator.onLine) {
          return this.crearError('SIN_CONEXION',
            'Sin conexión a internet.', detalle, 0);
        }
        return this.crearError('CORS',
          'La petición fue bloqueada. En APK: verifica que el manifest tenga permiso INTERNET. En web: puede ser CORS.',
          detalle, 0);
      }

      if (status === 401 || status === 403) {
        return this.crearError('API_KEY_INVALIDA',
          'API Key de RAWG inválida o expirada. Obtén una nueva en rawg.io/apidocs.',
          `HTTP ${status} — API Key usada: ${this.API_KEY.slice(0, 8)}...`, status);
      }

      if (status === 404) {
        return this.crearError('NO_ENCONTRADO',
          'Recurso no encontrado en la API de RAWG.',
          `HTTP 404 — ${err.url ?? ''}`, status);
      }

      if (status >= 500) {
        return this.crearError('SERVIDOR_CAIDO',
          'El servidor de RAWG está fallando. Intenta más tarde.',
          `HTTP ${status}`, status);
      }

      if (status === 429) {
        return this.crearError('API_KEY_INVALIDA',
          'Límite de peticiones RAWG alcanzado. La key demo tiene cuota baja. Regístrate en rawg.io para una key propia.',
          `HTTP 429 — Rate limit exceeded`, status);
      }

      return this.crearError('DESCONOCIDO',
        `Error HTTP ${status} al contactar RAWG.`,
        `HTTP ${status} — ${err.message ?? ''}`, status);
    }

    // Error genérico de red (fetch failed, ERR_NETWORK, etc.)
    const msg: string = (err?.message ?? '').toLowerCase();
    if (msg.includes('network') || msg.includes('fetch') || msg.includes('failed to fetch')) {
      return this.crearError('SIN_CONEXION',
        'Error de red. Verifica tu conexión a internet.',
        `Error: ${err.message}`);
    }

    return this.crearError('DESCONOCIDO',
      'Error inesperado al consultar la API de videojuegos.',
      `${err?.constructor?.name ?? 'Error'}: ${err?.message ?? JSON.stringify(err)}`);
  }

  private crearError(
    codigo: RawgErrorCode,
    mensaje: string,
    detalle: string,
    httpStatus?: number
  ): RawgError {
    // Siempre loguear en consola para facilitar depuración en APK/Firebase
    console.error(`[RAWG Error] [${codigo}] ${mensaje} | Detalle técnico: ${detalle}${httpStatus !== undefined ? ` | HTTP: ${httpStatus}` : ''}`);
    return { codigo, mensaje, detalle, httpStatus };
  }

  /** Devuelve un mensaje de icono según el tipo de error (para mostrar en UI) */
  getIconoError(codigo: RawgErrorCode): string {
    const iconos: Record<RawgErrorCode, string> = {
      SIN_CONEXION: 'cloud-offline-outline',
      TIMEOUT: 'time-outline',
      CORS: 'shield-outline',
      API_KEY_INVALIDA: 'key-outline',
      NO_ENCONTRADO: 'search-outline',
      SERVIDOR_CAIDO: 'cloud-offline-outline',
      RESPUESTA_VACIA: 'help-circle-outline',
      PARSE_ERROR: 'warning-outline',
      DESCONOCIDO: 'alert-circle-outline',
    };
    return iconos[codigo] ?? 'alert-circle-outline';
  }
}
