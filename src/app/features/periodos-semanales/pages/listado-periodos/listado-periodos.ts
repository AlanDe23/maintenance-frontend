
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import Swal from 'sweetalert2';

import {
  PeriodoSemanal,
  CrearPeriodoSemanal,
  EstadoPeriodo
} from '../../models/periodo-semanal.model';

import { PeriodoSemanalService } from '../../services/periodo-semanal.service';

@Component({
  selector: 'app-listado-periodos',
  standalone: true,
  imports: [],
  templateUrl: './listado-periodos.html',
  styleUrl: './listado-periodos.css'
})
export class ListadoPeriodos implements OnInit {

  private readonly periodoService = inject(PeriodoSemanalService);
  private readonly cdr = inject(ChangeDetectorRef);

  periodos: PeriodoSemanal[] = [];

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarPeriodos();
  }

  cargarPeriodos(): void {
    this.cargando = true;
    this.mensajeError = '';

    this.periodoService.obtenerTodos().subscribe({
      next: (respuesta) => {
        this.periodos = respuesta;
        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar los períodos:', error);

        this.mensajeError = 'No fue posible cargar los períodos semanales.';
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }

  obtenerCantidadAbiertos(): number {
    return this.periodos.filter(
      p => p.estado === EstadoPeriodo.Abierto
    ).length;
  }

  obtenerCantidadCerrados(): number {
    return this.periodos.filter(
      p => p.estado === EstadoPeriodo.Cerrado
    ).length;
  }

  obtenerNombreEstado(estado: EstadoPeriodo): string {
    return estado === EstadoPeriodo.Abierto
      ? 'Abierto'
      : 'Cerrado';
  }

  formatearFecha(fecha: string): string {
    const [anio, mes, dia] = fecha.split('-');

    return `${dia}/${mes}/${anio}`;
  }

  crearPeriodo(): void {

    Swal.fire({
      title: 'Crear período semanal',
      html: `
        <div class="text-start">
          <label for="fechaInicio" class="form-label">
            Fecha de inicio
          </label>

          <input
            id="fechaInicio"
            type="date"
            class="form-control">
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Crear período',
      cancelButtonText: 'Cancelar',
      focusConfirm: false,
      preConfirm: () => {
        const fechaInicio = (
          document.getElementById('fechaInicio') as HTMLInputElement
        ).value;

        if (!fechaInicio) {
          Swal.showValidationMessage(
            'Debes seleccionar la fecha de inicio.'
          );
          return false;
        }

        return { fechaInicio };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.registrarPeriodo(resultado.value);
      }
    });
  }

  registrarPeriodo(dto: CrearPeriodoSemanal): void {

    this.periodoService.crear(dto).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Período creado',
          text: 'El período semanal se registró correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarPeriodos();
      },
      error: (error) => {
        console.error('Error al crear período:', error);

        Swal.fire({
          icon: 'error',
          title: 'No fue posible crear el período',
          text: error.error?.message ||
            'Ocurrió un error al registrar el período semanal.'
        });
      }
    });
  }

  cerrarPeriodo(periodo: PeriodoSemanal): void {

    Swal.fire({
      icon: 'warning',
      title: '¿Cerrar período?',
      text: `¿Estás seguro de que deseas cerrar el período del ${this.formatearFecha(periodo.fechaInicio)} al ${this.formatearFecha(periodo.fechaFin)}?`,
      showCancelButton: true,
      confirmButtonText: 'Sí, cerrar período',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#dc3545'
    }).then(resultado => {
      if (resultado.isConfirmed) {
        this.confirmarCierre(periodo.idPeriodo);
      }
    });
  }

  confirmarCierre(id: number): void {

    this.periodoService.cerrar(id).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Período cerrado',
          text: 'El período se cerró correctamente.',
          timer: 1800,
          showConfirmButton: false
        });

        this.cargarPeriodos();
      },
      error: (error) => {
        console.error('Error al cerrar período:', error);

        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: error.error?.message ||
            'No fue posible cerrar el período.'
        });
      }
    });
  }
}
