
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import Swal from 'sweetalert2';

import {
  Especialidad,
  CrearEspecialidad,
  ActualizarEspecialidad
} from '../../models/especialidad.model';

import { EspecialidadService } from '../../services/especialidad.service';

@Component({
  selector: 'app-listado-especialidades',
  standalone: true,
  imports: [],
  templateUrl: './listado-especialidades.html',
  styleUrl: './listado-especialidades.css'
})
export class ListadoEspecialidades implements OnInit {

  private readonly especialidadService = inject(EspecialidadService);
  private readonly cdr = inject(ChangeDetectorRef);

  especialidades: Especialidad[] = [];

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarEspecialidades();
  }

  // Cargar todas las especialidades.
  cargarEspecialidades(): void {

    this.cargando = true;
    this.mensajeError = '';

    this.especialidadService.obtenerTodas().subscribe({
      next: respuesta => {
        this.especialidades = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: error => {
        console.error('Error al cargar especialidades:', error);

        this.mensajeError = 'No fue posible cargar las especialidades.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  // Escapar texto para evitar insertar HTML no confiable.
  escaparHtml(texto: string): string {
    return texto.replace(/[&<>"']/g, caracter => {
      const entidades: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };

      return entidades[caracter];
    });
  }

  // Abrir formulario para crear una especialidad.
  crearEspecialidad(): void {

    Swal.fire({
      title: 'Nueva especialidad',
      input: 'text',
      inputLabel: 'Nombre de la especialidad',
      inputPlaceholder: 'Ej. Electricidad industrial',
      showCancelButton: true,
      confirmButtonText: 'Registrar',
      cancelButtonText: 'Cancelar',
      inputValidator: valor => {
        if (!valor || !valor.trim()) {
          return 'Debes introducir el nombre de la especialidad.';
        }

        if (valor.trim().length > 150) {
          return 'El nombre no puede superar los 150 caracteres.';
        }

        return null;
      }
    }).then(resultado => {

      if (resultado.isConfirmed && resultado.value) {

        const dto: CrearEspecialidad = {
          nombre: resultado.value.trim()
        };

        this.registrarEspecialidad(dto);
      }
    });
  }

  // Registrar especialidad.
  registrarEspecialidad(dto: CrearEspecialidad): void {

    this.especialidadService.crear(dto).subscribe({
      next: () => {

        Swal.fire({
          icon: 'success',
          title: 'Especialidad registrada',
          text: 'La especialidad se registró correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarEspecialidades();
      },
      error: error => {

        console.error('Error al registrar especialidad:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error al registrar',
          text: error.error?.message ||
            'No fue posible registrar la especialidad.'
        });
      }
    });
  }

  // Abrir formulario para editar.
  editarEspecialidad(especialidad: Especialidad): void {

    Swal.fire({
      title: 'Editar especialidad',
      input: 'text',
      inputLabel: 'Nombre de la especialidad',
      inputValue: especialidad.nombre,
      showCancelButton: true,
      confirmButtonText: 'Guardar cambios',
      cancelButtonText: 'Cancelar',
      inputValidator: valor => {

        if (!valor || !valor.trim()) {
          return 'Debes introducir el nombre de la especialidad.';
        }

        if (valor.trim().length > 150) {
          return 'El nombre no puede superar los 150 caracteres.';
        }

        return null;
      }
    }).then(resultado => {

      if (resultado.isConfirmed && resultado.value) {

        const dto: ActualizarEspecialidad = {
          nombre: resultado.value.trim()
        };

        this.actualizarEspecialidad(especialidad.idEspecialidad, dto);
      }
    });
  }

  // Actualizar especialidad.
  actualizarEspecialidad(
    id: number,
    dto: ActualizarEspecialidad
  ): void {

    this.especialidadService.actualizar(id, dto).subscribe({
      next: () => {

        Swal.fire({
          icon: 'success',
          title: 'Especialidad actualizada',
          text: 'Los cambios se guardaron correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarEspecialidades();
      },
      error: error => {

        console.error('Error al actualizar especialidad:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error al actualizar',
          text: error.error?.message ||
            'No fue posible actualizar la especialidad.'
        });
      }
    });
  }

  // Confirmar desactivación.
  desactivarEspecialidad(especialidad: Especialidad): void {

    Swal.fire({
      icon: 'warning',
      title: '¿Desactivar especialidad?',
      text: `¿Estás seguro de que deseas desactivar "${especialidad.nombre}"?`,
      showCancelButton: true,
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545'
    }).then(resultado => {

      if (resultado.isConfirmed) {
        this.confirmarDesactivacion(especialidad.idEspecialidad);
      }
    });
  }

  // Ejecutar desactivación.
  confirmarDesactivacion(id: number): void {

    this.especialidadService.desactivar(id).subscribe({
      next: () => {

        Swal.fire({
          icon: 'success',
          title: 'Especialidad desactivada',
          text: 'La especialidad se desactivó correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarEspecialidades();
      },
      error: error => {

        console.error('Error al desactivar especialidad:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message ||
            'No fue posible desactivar la especialidad.'
        });
      }
    });
  }
}
