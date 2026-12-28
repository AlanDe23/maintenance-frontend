
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import {
  Tecnico,
  CrearTecnico,
  ActualizarTecnico
} from '../../models/tecnico.model';

import { Especialidad } from '../../models/especialidad.model';

import { TecnicoService } from '../../services/tecnico.service';
import { EspecialidadService } from '../../services/especialidad.service';

@Component({
  selector: 'app-listado-tecnicos',
  standalone: true,
  imports: [],
  templateUrl: './listado-tecnicos.html',
  styleUrl: './listado-tecnicos.css'
})
export class ListadoTecnicos implements OnInit {

  private readonly tecnicoService = inject(TecnicoService);
  private readonly especialidadService = inject(EspecialidadService);
  private readonly cdr = inject(ChangeDetectorRef);

  tecnicos: Tecnico[] = [];
  especialidades: Especialidad[] = [];

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarDatos();
  }

  cargarDatos(): void {
    this.cargando = true;
    this.mensajeError = '';

    forkJoin({
      tecnicos: this.tecnicoService.obtenerTodas(),
      especialidades: this.especialidadService.obtenerTodas()
    }).subscribe({
      next: (respuesta) => {
        this.tecnicos = respuesta.tecnicos;
        this.especialidades = respuesta.especialidades;

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar los técnicos:', error);

        this.mensajeError = 'No fue posible cargar los técnicos.';
        this.cargando = false;

        this.cdr.detectChanges();
      }
    });
  }

  obtenerNombreEspecialidad(idEspecialidad: number): string {
    const especialidad = this.especialidades.find(
      e => e.idEspecialidad === idEspecialidad
    );

    return especialidad?.nombre ?? 'Sin especialidad';
  }

  escaparHtml(texto: string): string {
    return texto
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  crearTecnico(): void {

    if (this.especialidades.filter(e => e.activa).length === 0) {
      Swal.fire({
        icon: 'warning',
        title: 'Sin especialidades',
        text: 'Primero debes registrar y activar al menos una especialidad.'
      });
      return;
    }

    const opcionesEspecialidades = this.especialidades
      .filter(e => e.activa)
      .map(e => `
        <option value="${e.idEspecialidad}">
          ${this.escaparHtml(e.nombre)}
        </option>
      `)
      .join('');

    Swal.fire({
      title: 'Registrar técnico',
      html: `
        <div class="text-start">
          <label class="form-label">Nombre completo</label>
          <input id="nombre" class="form-control mb-3"
            maxlength="150" placeholder="Nombre del técnico">

          <label class="form-label">Especialidad</label>
          <select id="especialidad" class="form-select mb-3">
            <option value="">Selecciona una especialidad</option>
            ${opcionesEspecialidades}
          </select>

          <label class="form-label">Teléfono</label>
          <input id="telefono" class="form-control"
            maxlength="20" placeholder="Teléfono (opcional)">
        </div>
      `,
      confirmButtonText: 'Registrar',
      cancelButtonText: 'Cancelar',
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const idEspecialidad = (
          document.getElementById('especialidad') as HTMLSelectElement
        ).value;

        const telefono = (
          document.getElementById('telefono') as HTMLInputElement
        ).value.trim();

        if (!nombre) {
          Swal.showValidationMessage('El nombre del técnico es obligatorio.');
          return false;
        }

        if (!idEspecialidad) {
          Swal.showValidationMessage('Debes seleccionar una especialidad.');
          return false;
        }

        return {
          nombre,
          idEspecialidad: Number(idEspecialidad),
          telefono: telefono || null
        };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.registrarTecnico(resultado.value);
      }
    });
  }

  registrarTecnico(dto: CrearTecnico): void {
    this.tecnicoService.crear(dto).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Técnico registrado',
          text: 'El técnico se registró correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarDatos();
      },
      error: (error) => {
        console.error('Error al registrar técnico:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message ||
            'No fue posible registrar el técnico.'
        });
      }
    });
  }

  editarTecnico(tecnico: Tecnico): void {

    const opcionesEspecialidades = this.especialidades
      .filter(e => e.activa || e.idEspecialidad === tecnico.idEspecialidad)
      .map(e => `
        <option
          value="${e.idEspecialidad}"
          ${e.idEspecialidad === tecnico.idEspecialidad ? 'selected' : ''}>
          ${this.escaparHtml(e.nombre)}
        </option>
      `)
      .join('');

    Swal.fire({
      title: 'Editar técnico',
      html: `
        <div class="text-start">
          <label class="form-label">Nombre completo</label>
          <input id="nombre" class="form-control mb-3"
            maxlength="150"
            value="${this.escaparHtml(tecnico.nombre)}">

          <label class="form-label">Especialidad</label>
          <select id="especialidad" class="form-select mb-3">
            ${opcionesEspecialidades}
          </select>

          <label class="form-label">Teléfono</label>
          <input id="telefono" class="form-control"
            maxlength="20"
            value="${this.escaparHtml(tecnico.telefono ?? '')}">
        </div>
      `,
      confirmButtonText: 'Guardar cambios',
      cancelButtonText: 'Cancelar',
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const idEspecialidad = (
          document.getElementById('especialidad') as HTMLSelectElement
        ).value;

        const telefono = (
          document.getElementById('telefono') as HTMLInputElement
        ).value.trim();

        if (!nombre) {
          Swal.showValidationMessage('El nombre del técnico es obligatorio.');
          return false;
        }

        if (!idEspecialidad) {
          Swal.showValidationMessage('Debes seleccionar una especialidad.');
          return false;
        }

        return {
          nombre,
          idEspecialidad: Number(idEspecialidad),
          telefono: telefono || null
        };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.actualizarTecnico(tecnico.idTecnico, resultado.value);
      }
    });
  }

  actualizarTecnico(id: number, dto: ActualizarTecnico): void {
    this.tecnicoService.actualizar(id, dto).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Técnico actualizado',
          text: 'Los cambios se guardaron correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarDatos();
      },
      error: (error) => {
        console.error('Error al actualizar técnico:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message ||
            'No fue posible actualizar el técnico.'
        });
      }
    });
  }

  desactivarTecnico(tecnico: Tecnico): void {
    Swal.fire({
      icon: 'warning',
      title: '¿Desactivar técnico?',
      text: `¿Estás seguro de que deseas desactivar a ${tecnico.nombre}?`,
      showCancelButton: true,
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545'
    }).then(resultado => {
      if (resultado.isConfirmed) {
        this.confirmarDesactivacion(tecnico.idTecnico);
      }
    });
  }

  confirmarDesactivacion(id: number): void {
    this.tecnicoService.desactivar(id).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Técnico desactivado',
          text: 'El técnico fue desactivado correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarDatos();
      },
      error: (error) => {
        console.error('Error al desactivar técnico:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message ||
            'No fue posible desactivar el técnico.'
        });
      }
    });
  }
}
