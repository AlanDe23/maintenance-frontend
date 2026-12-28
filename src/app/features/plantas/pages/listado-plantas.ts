
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { PlantaService } from '../../../features/plantas/services/planta.service';

import {
  Planta,
  CrearPlanta,
  ActualizarPlanta
} from '../../../features/plantas/models/planta.model';

import Swal from 'sweetalert2';

@Component({
  selector: 'app-listado-plantas',
  imports: [],
  templateUrl: './listado-plantas.html',
  styleUrl: './listado-plantas.css'
})
export class ListadoPlantas implements OnInit {

  private readonly plantaService = inject(PlantaService);
  private readonly cdr = inject(ChangeDetectorRef);

  plantas: Planta[] = [];

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarPlantas();
  }

  // Consultar todas las plantas.
  cargarPlantas(): void {

    this.cargando = true;
    this.mensajeError = '';

    this.cdr.detectChanges();

    this.plantaService.obtenerTodas().subscribe({

      next: (resultado) => {

        this.plantas = resultado;
        this.cargando = false;

        console.log('Plantas recibidas:', this.plantas);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar las plantas:', error);

        this.mensajeError =
          error.status === 401 || error.status === 403
            ? 'No tienes autorización para consultar las plantas.'
            : 'No fue posible cargar las plantas.';

        this.cargando = false;

        this.cdr.detectChanges();
      }

    });
  }

  // Mostrar formulario para registrar una planta.
  crearPlanta(): void {

    Swal.fire({
      title: 'Registrar nueva planta',
      html: `
        <div class="text-start">
          <label for="codigo" class="form-label">Código</label>
          <input
            id="codigo"
            class="form-control mb-3"
            maxlength="30"
            placeholder="Ej. PL-001">

          <label for="nombre" class="form-label">Nombre</label>
          <input
            id="nombre"
            class="form-control mb-3"
            maxlength="150"
            placeholder="Nombre de la planta">

          <label for="descripcion" class="form-label">Descripción</label>
          <textarea
            id="descripcion"
            class="form-control"
            maxlength="500"
            rows="3"
            placeholder="Descripción opcional"></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Registrar planta',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#17365d',
      focusConfirm: false,

      preConfirm: () => {

        const codigo = (
          document.getElementById('codigo') as HTMLInputElement
        ).value.trim();

        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const descripcion = (
          document.getElementById('descripcion') as HTMLTextAreaElement
        ).value.trim();

        if (!codigo) {
          Swal.showValidationMessage(
            'El código de la planta es obligatorio.'
          );
          return false;
        }

        if (!nombre) {
          Swal.showValidationMessage(
            'El nombre de la planta es obligatorio.'
          );
          return false;
        }

        const dto: CrearPlanta = {
          codigo,
          nombre,
          descripcion: descripcion || null
        };

        return dto;
      }

    }).then((resultado) => {

      if (resultado.isConfirmed && resultado.value) {
        this.registrarPlanta(resultado.value);
      }

    });
  }   



  // Editar una planta existente.
  editarPlanta(planta: Planta): void {

    Swal.fire({
      title: 'Editar planta',
      html: `
        <div class="text-start">

          <label for="codigo" class="form-label">Código</label>
          <input
            id="codigo"
            class="form-control mb-3"
            maxlength="30"
            value="${this.escaparHtml(planta.codigo)}">

          <label for="nombre" class="form-label">Nombre</label>
          <input
            id="nombre"
            class="form-control mb-3"
            maxlength="150"
            value="${this.escaparHtml(planta.nombre)}">

          <label for="descripcion" class="form-label">Descripción</label>
          <textarea
            id="descripcion"
            class="form-control"
            maxlength="500"
            rows="3">${this.escaparHtml(planta.descripcion ?? '')}</textarea>

        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar cambios',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#17365d',
      focusConfirm: false,

      preConfirm: () => {

        const codigo = (
          document.getElementById('codigo') as HTMLInputElement
        ).value.trim();

        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const descripcion = (
          document.getElementById('descripcion') as HTMLTextAreaElement
        ).value.trim();

        if (!codigo) {
          Swal.showValidationMessage('El código es obligatorio.');
          return false;
        }

        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio.');
          return false;
        }

        const dto: ActualizarPlanta = {
          codigo,
          nombre,
          descripcion: descripcion || null
        };

        return dto;
      }

    }).then((resultado) => {

      if (resultado.isConfirmed && resultado.value) {
        this.actualizarPlanta(planta.idPlanta, resultado.value);
      }

    });

  }

  // Escapar caracteres especiales antes de insertar valores en HTML.
  private escaparHtml(valor: string): string {
    return valor
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  } 



  // Confirmar la desactivación de una planta.
  desactivarPlanta(planta: Planta): void {

    Swal.fire({
      title: '¿Desactivar planta?',
      text: `¿Estás seguro de que deseas desactivar "${planta.nombre}"?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545',
      cancelButtonColor: '#6c757d',
      reverseButtons: true
    }).then((resultado) => {

      if (resultado.isConfirmed) {
        this.confirmarDesactivacion(planta.idPlanta);
      }

    });

  }  


  // Ejecutar la desactivación en el backend.
  confirmarDesactivacion(id: number): void {

    Swal.fire({
      title: 'Desactivando planta...',
      text: 'Por favor espera.',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.plantaService.desactivar(id).subscribe({

      next: () => {

        Swal.fire({
          icon: 'success',
          title: '¡Planta desactivada!',
          text: 'La planta se desactivó correctamente.',
          confirmButtonColor: '#17365d'
        });

        // Recargar el listado para actualizar su estado.
        this.cargarPlantas();

      },

      error: (error) => {

        console.error('Error al desactivar la planta:', error);

        let mensaje = 'No fue posible desactivar la planta.';

        if (error.status === 404) {
          mensaje = 'La planta que intentas desactivar no existe.';
        } else if (error.status === 401 || error.status === 403) {
          mensaje = 'No tienes autorización para desactivar plantas.';
        }

        Swal.fire({
          icon: 'error',
          title: 'Error al desactivar',
          text: mensaje,
          confirmButtonColor: '#17365d'
        });

      }

    });

  }



  
  // Enviar los cambios de la planta al backend.
  actualizarPlanta(id: number, dto: ActualizarPlanta): void {

    Swal.fire({
      title: 'Actualizando planta...',
      text: 'Por favor espera.',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.plantaService.actualizar(id, dto).subscribe({

      next: () => {

        Swal.fire({
          icon: 'success',
          title: '¡Planta actualizada!',
          text: 'Los cambios se guardaron correctamente.',
          confirmButtonColor: '#17365d'
        });

        // Actualizar el listado.
        this.cargarPlantas();

      },

      error: (error) => {

        console.error('Error al actualizar la planta:', error);

        let mensaje = 'No fue posible actualizar la planta.';

        if (error.status === 400) {
          mensaje = 'Los datos enviados no son válidos.';
        } else if (error.status === 404) {
          mensaje = 'La planta que intentas actualizar no existe.';
        } else if (error.status === 409) {
          mensaje = 'Ya existe otra planta con ese código.';
        } else if (error.status === 401 || error.status === 403) {
          mensaje = 'No tienes autorización para actualizar plantas.';
        }

        Swal.fire({
          icon: 'error',
          title: 'Error al actualizar',
          text: mensaje,
          confirmButtonColor: '#17365d'
        });

      }

    });

  }


  // Registrar una planta en el backend.
  registrarPlanta(dto: CrearPlanta): void {

    Swal.fire({
      title: 'Registrando planta...',
      text: 'Por favor espera.',
      allowOutsideClick: false,
      allowEscapeKey: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.plantaService.crear(dto).subscribe({

      next: (respuesta) => {

        console.log('Planta registrada:', respuesta);

        Swal.fire({
          icon: 'success',
          title: '¡Planta registrada!',
          text: 'La planta se registró correctamente.',
          confirmButtonColor: '#17365d'
        });

        // Actualizar el listado.
        this.cargarPlantas();

      },

      error: (error) => {

        console.error('Error al registrar la planta:', error);

        let mensaje = 'No fue posible registrar la planta.';

        if (error.status === 400) {
          mensaje = 'Los datos enviados no son válidos.';
        } else if (error.status === 409) {
          mensaje = 'Ya existe una planta con ese código.';
        } else if (error.status === 401 || error.status === 403) {
          mensaje = 'No tienes autorización para registrar plantas.';
        }

        Swal.fire({
          icon: 'error',
          title: 'Error al registrar',
          text: mensaje,
          confirmButtonColor: '#17365d'
        });

      }

    });

  }

  


}
