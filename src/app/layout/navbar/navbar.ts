import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';

import { AuthService } from '../../core/services/auth.service';

@Component({
  imports: [],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {

  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Cerrar sesión.
  cerrarSesion(): void {

    Swal.fire({
      title: '¿Cerrar sesión?',
      text: '¿Estás seguro de que deseas salir del sistema?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: '#17365d',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Sí, cerrar sesión',
      cancelButtonText: 'Cancelar'
    }).then(resultado => {

      if (resultado.isConfirmed) {

        this.authService.logout().subscribe({

          next: () => {
            this.finalizarSesion();
          },

          error: () => {
            this.finalizarSesion();
          }

        });

      }

    });
  }

  // Finalizar sesión y regresar al login.
  private finalizarSesion(): void {

    this.authService.limpiarTokens();

    this.router.navigate(['/login']);

  }
}