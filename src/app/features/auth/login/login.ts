import { Component, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { finalize } from 'rxjs';
import Swal from 'sweetalert2';
import { AuthService } from '../../../core/services/auth.service';
import { LoginRequest } from '../../../core/models/login.model';

@Component({
  imports: [ReactiveFormsModule],
  selector: 'app-login',
  styleUrl: './login.css',
  templateUrl: './login.html',
})
export class Login {

  private readonly formBuilder = inject(FormBuilder);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);

  // Indicador de carga.
  readonly cargando = signal(false);

  // Formulario de inicio de sesión.
  readonly loginForm = this.formBuilder.nonNullable.group({
    nombreUsuario: ['', Validators.required],
    password: ['', Validators.required]
  });

  // Iniciar sesión.
  iniciarSesion(): void {

    // Validar el formulario.
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();

      Swal.fire({
        icon: 'warning',
        title: 'Campos obligatorios',
        text: 'Debes ingresar tu nombre de usuario y contraseña.',
        confirmButtonColor: '#17365d'
      });

      return;
    }

    const datos: LoginRequest = this.loginForm.getRawValue();

    this.cargando.set(true);

    // Enviar credenciales al backend.
    this.authService.login(datos)
      .pipe(
        finalize(() => this.cargando.set(false))
      )
      .subscribe({
        next: () => {

          // Redirigir al Dashboard.
          this.router.navigate(['/dashboard']);

        },

        error: () => {

          Swal.fire({
            icon: 'error',
            title: 'Error al iniciar sesión',
            text: 'Verifica tu nombre de usuario y contraseña.',
            confirmButtonColor: '#17365d'
          });

        }
      });
  }
}