import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import Swal from 'sweetalert2';

import { TipoMantenimientoService } from '../../services/tipo-mantenimiento.service';

import {
  TipoMantenimiento,
  CrearTipoMantenimiento,
  ActualizarTipoMantenimiento
} from '../../models/tipo-mantenimiento.model';

@Component({
  selector: 'app-listado-tipos-mantenimiento',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listado-tipos-mantenimiento.html',
  styleUrl: './listado-tipos-mantenimiento.css'
})
export class ListadoTiposMantenimiento implements OnInit {

  tiposMantenimiento: TipoMantenimiento[] = [];

  cargando = false;

  constructor(
    private tipoMantenimientoService: TipoMantenimientoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarTiposMantenimiento();
  }

  cargarTiposMantenimiento(): void {
    this.cargando = true;

    this.tipoMantenimientoService.obtenerTodos().subscribe({
      next: (respuesta) => {
        this.tiposMantenimiento = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar los tipos de mantenimiento:', error);

        this.cargando = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          'No fue posible cargar los tipos de mantenimiento.',
          'error'
        );
      }
    });
  }

  get totalTipos(): number {
    return this.tiposMantenimiento.length;
  }

  get tiposActivos(): number {
    return this.tiposMantenimiento.filter(t => t.activo).length;
  }

  get tiposInactivos(): number {
    return this.tiposMantenimiento.filter(t => !t.activo).length;
  }

  escaparHtml(valor: string | null | undefined): string {
    return (valor ?? '').replace(/[&<>"']/g, caracter => {
      const caracteres: { [key: string]: string } = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      };

      return caracteres[caracter];
    });
  }

  crearTipoMantenimiento(): void {
    Swal.fire({
      title: 'Nuevo tipo de mantenimiento',
      html: `
        <div class="text-start">
          <label class="form-label">Nombre</label>
          <input id="nombre" class="form-control" maxlength="100"
                 placeholder="Nombre del tipo de mantenimiento">

          <label class="form-label mt-3">Descripción</label>
          <textarea id="descripcion" class="form-control" maxlength="500"
                    placeholder="Descripción (opcional)"></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Guardar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#198754',
      preConfirm: () => {
        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const descripcion = (
          document.getElementById('descripcion') as HTMLTextAreaElement
        ).value.trim();

        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio.');
          return false;
        }

        return {
          nombre,
          descripcion: descripcion || null
        };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.registrarTipoMantenimiento(resultado.value);
      }
    });
  }

  registrarTipoMantenimiento(dto: CrearTipoMantenimiento): void {
    this.tipoMantenimientoService.crear(dto).subscribe({
      next: () => {
        Swal.fire(
          'Registrado',
          'El tipo de mantenimiento fue creado correctamente.',
          'success'
        );

        this.cargarTiposMantenimiento();
      },
      error: error => {
        console.error(error);

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible registrar el tipo de mantenimiento.',
          'error'
        );
      }
    });
  }

  editarTipoMantenimiento(tipo: TipoMantenimiento): void {
    Swal.fire({
      title: 'Editar tipo de mantenimiento',
      html: `
        <div class="text-start">
          <label class="form-label">Nombre</label>
          <input id="nombre" class="form-control" maxlength="100"
                 value="${this.escaparHtml(tipo.nombre)}">

          <label class="form-label mt-3">Descripción</label>
          <textarea id="descripcion" class="form-control" maxlength="500">${this.escaparHtml(tipo.descripcion)}</textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#0d6efd',
      preConfirm: () => {
        const nombre = (
          document.getElementById('nombre') as HTMLInputElement
        ).value.trim();

        const descripcion = (
          document.getElementById('descripcion') as HTMLTextAreaElement
        ).value.trim();

        if (!nombre) {
          Swal.showValidationMessage('El nombre es obligatorio.');
          return false;
        }

        return {
          nombre,
          descripcion: descripcion || null
        };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.actualizarTipoMantenimiento(
          tipo.idTipoMantenimiento,
          resultado.value
        );
      }
    });
  }

  actualizarTipoMantenimiento(
    id: number,
    dto: ActualizarTipoMantenimiento
  ): void {
    this.tipoMantenimientoService.actualizar(id, dto).subscribe({
      next: () => {
        Swal.fire(
          'Actualizado',
          'El tipo de mantenimiento fue actualizado correctamente.',
          'success'
        );

        this.cargarTiposMantenimiento();
      },
      error: error => {
        console.error(error);

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible actualizar el tipo de mantenimiento.',
          'error'
        );
      }
    });
  }

  desactivarTipoMantenimiento(tipo: TipoMantenimiento): void {
    Swal.fire({
      title: '¿Desactivar tipo de mantenimiento?',
      text: `Se desactivará "${tipo.nombre}".`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, desactivar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545'
    }).then(resultado => {
      if (resultado.isConfirmed) {
        this.confirmarDesactivacion(tipo.idTipoMantenimiento);
      }
    });
  }

  confirmarDesactivacion(id: number): void {
    this.tipoMantenimientoService.desactivar(id).subscribe({
      next: () => {
        Swal.fire(
          'Desactivado',
          'El tipo de mantenimiento fue desactivado correctamente.',
          'success'
        );

        this.cargarTiposMantenimiento();
      },
      error: error => {
        console.error(error);

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible desactivar el tipo de mantenimiento.',
          'error'
        );
      }
    });
  }
}