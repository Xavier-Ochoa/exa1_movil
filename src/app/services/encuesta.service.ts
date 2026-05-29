import { Injectable } from '@angular/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { environment } from '../../environments/environment';

export interface Encuesta {
  id?: number;
  alias: string;
  edad: string;
  rol: string;
  videojuego: string;
  plataforma: string;
  genero: string;
  comentario?: string;
  latitud?: number;
  longitud?: number;
  lugar?: string;
  fecha_hora?: string;
  imagen_url?: string;
  user_id?: string;
}

@Injectable({ providedIn: 'root' })
export class EncuestaService {
  private supabase: SupabaseClient;
  private BUCKET = 'encuestas-imagenes';

  constructor() {
    this.supabase = createClient(environment.supabaseUrl, environment.supabaseKey);
  }

  async listar(): Promise<Encuesta[]> {
    const { data, error } = await this.supabase
      .from('encuestas')
      .select('*')
      .order('id', { ascending: false });
    if (error) throw error;
    return data as Encuesta[];
  }

  async obtenerPorId(id: number): Promise<Encuesta> {
    const { data, error } = await this.supabase
      .from('encuestas')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data as Encuesta;
  }

  async crear(encuesta: Encuesta): Promise<Encuesta> {
    const { data, error } = await this.supabase
      .from('encuestas')
      .insert(encuesta)
      .select()
      .single();
    if (error) throw error;
    return data as Encuesta;
  }

  async actualizar(id: number, encuesta: Encuesta): Promise<Encuesta> {
    const { id: _ignorar, ...payload } = encuesta;
    const { data, error } = await this.supabase
      .from('encuestas')
      .update(payload)
      .eq('id', id)
      .select()
      .single();
    if (error) throw error;
    return data as Encuesta;
  }

  async eliminar(id: number) {
    const { error } = await this.supabase.from('encuestas').delete().eq('id', id);
    if (error) throw error;
  }

  async subirImagen(file: File): Promise<string> {
    const ext = file.name.split('.').pop();
    // Nombre único por timestamp — nunca colisiona con archivos anteriores
    const fileName = `foto_${Date.now()}.${ext}`;
    const { error } = await this.supabase.storage
      .from(this.BUCKET)
      .upload(fileName, file, {
        upsert: false,          // false: nunca sobreescribe, siempre archivo nuevo
        cacheControl: '0'       // le dice al CDN que no cachee esta imagen
      });
    if (error) throw error;
    const { data } = this.supabase.storage.from(this.BUCKET).getPublicUrl(fileName);
    // Se agrega timestamp a la URL para que el navegador tampoco use su caché local
    return `${data.publicUrl}?t=${Date.now()}`;
  }

  async obtenerUbicacion(): Promise<{ latitud: number; longitud: number }> {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocalización no disponible'));
        return;
      }
      navigator.geolocation.getCurrentPosition(
        pos => resolve({ latitud: pos.coords.latitude, longitud: pos.coords.longitude }),
        err => reject(err),
        { enableHighAccuracy: true, timeout: 10000 }
      );
    });
  }
}