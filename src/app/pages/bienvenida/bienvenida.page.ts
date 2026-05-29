import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { IonContent, IonIcon } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import {
  gameControllerOutline, logInOutline, personAddOutline,
  qrCodeOutline, closeOutline, chatbubbleEllipsesOutline
} from 'ionicons/icons';

@Component({
  selector: 'app-bienvenida',
  templateUrl: './bienvenida.page.html',
  styleUrls: ['./bienvenida.page.scss'],
  standalone: true,
  imports: [CommonModule, IonContent, IonIcon]
})
export class BienvenidaPage {
  mostrarQR = false;
  qrError = false;

  constructor(private router: Router) {
    addIcons({
      gameControllerOutline, logInOutline, personAddOutline,
      qrCodeOutline, closeOutline, chatbubbleEllipsesOutline
    });
  }

  irLogin() {
    this.router.navigateByUrl('/login');
  }

  irRegistro() {
    this.router.navigate(['/login'], { queryParams: { modo: 'registro' } });
  }

  verQR() {
    this.mostrarQR = true;
    this.qrError = false;
  }

  cerrarQR() {
    this.mostrarQR = false;
  }
}
