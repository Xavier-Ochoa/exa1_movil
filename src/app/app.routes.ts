import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'bienvenida', pathMatch: 'full' },
  {
    path: 'bienvenida',
    loadComponent: () => import('./pages/bienvenida/bienvenida.page').then(m => m.BienvenidaPage)
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then(m => m.LoginPage)
  },
  {
    path: 'encuestas',
    loadComponent: () => import('./pages/encuestas/encuestas.page').then(m => m.EncuestasPage),
    canActivate: [authGuard]
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./pages/dashboard/dashboard.page').then(m => m.DashboardPage),
    canActivate: [authGuard]
  },
  {
    path: 'encuesta-form',
    loadComponent: () => import('./pages/encuesta-form/encuesta-form.page').then(m => m.EncuestaFormPage),
    canActivate: [authGuard]
  },
  {
    path: 'encuesta-form/:id',
    loadComponent: () => import('./pages/encuesta-form/encuesta-form.page').then(m => m.EncuestaFormPage),
    canActivate: [authGuard]
  },
  {
    path: 'encuesta-detalle/:id',
    loadComponent: () => import('./pages/encuesta-detalle/encuesta-detalle.page').then(m => m.EncuestaDetallePage),
    canActivate: [authGuard]
  },
  {
    path: 'gadgets',
    loadComponent: () => import('./pages/gadgets/gadgets.page').then(m => m.GadgetsPage),
    canActivate: [authGuard]
  },
  {
    path: 'gadget-form',
    loadComponent: () => import('./pages/gadget-form/gadget-form.page').then(m => m.GadgetFormPage),
    canActivate: [authGuard]
  },
  {
    path: 'gadget-form/:id',
    loadComponent: () => import('./pages/gadget-form/gadget-form.page').then(m => m.GadgetFormPage),
    canActivate: [authGuard]
  },
  {
    path: 'gadget-detalle/:id',
    loadComponent: () => import('./pages/gadget-detalle/gadget-detalle.page').then(m => m.GadgetDetallePage),
    canActivate: [authGuard]
  }
];
