import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { SupabaseService } from '../services/supabase.service';
import { filter, firstValueFrom, timeout, catchError } from 'rxjs';
import { of } from 'rxjs';

export const authGuard: CanActivateFn = async () => {
  const supabaseService = inject(SupabaseService);
  const router = inject(Router);

  try {
    // Espera hasta que session$ emita un valor definido (null o Session)
    // Timeout de 5s para evitar que se cuelgue si Supabase no responde
    const session = await firstValueFrom(
      supabaseService.session$.pipe(
        filter(s => s !== undefined),
        timeout(5000),
        catchError(() => of(null))
      )
    );

    if (session) {
      return true;
    }
  } catch {
    // Si algo falla inesperadamente, redirigir a login de forma segura
  }

  router.navigateByUrl('/login', { replaceUrl: true });
  return false;
};