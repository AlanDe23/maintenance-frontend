
import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import {
  ActividadMantenimiento,
  CrearActividadMantenimiento,
  ActualizarActividadMantenimiento,
  EstadoActividad
} from '../../models/actividad-mantenimiento.model';

import { ActividadMantenimientoService } from '../../services/actividad-mantenimiento.service';
import { PlantaService } from '../../../plantas/services/planta.service';
import { PeriodoSemanalService } from '../../../periodos-semanales/services/periodo-semanal.service';
import { ProduccionSemanalService } from '../../../producciones-semanales/services/produccion-semanal.service';
import { TipoMantenimientoService } from '../../../tipos-mantenimiento/services/tipo-mantenimiento.service';
import { EspecialidadService } from '../../../especialidades/services/especialidad.service';
import { TecnicoService } from '../../../tecnicos/services/tecnico.service';

import { Planta } from '../../../plantas/models/planta.model';
import { PeriodoSemanal } from '../../../periodos-semanales/models/periodo-semanal.model';
import { ProduccionSemanal } from '../../../producciones-semanales/models/produccion-semanal.model';
import { TipoMantenimiento } from '../../../tipos-mantenimiento/models/tipo-mantenimiento.model';
import { Especialidad } from '../../../especialidades/models/especialidad.model';
import { Tecnico } from '../../../tecnicos/models/tecnico.model';

@Component({
  selector: 'app-listado-actividades-mantenimiento',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listado-actividades-mantenimiento.html',
  styleUrl: './listado-actividades-mantenimiento.css'
})
export class ListadoActividadesMantenimiento implements OnInit {

  actividades: ActividadMantenimiento[] = [];
  plantas: Planta[] = [];
  periodos: PeriodoSemanal[] = [];
  producciones: ProduccionSemanal[] = [];
  tiposMantenimiento: TipoMantenimiento[] = [];
  especialidades: Especialidad[] = [];
  tecnicos: Tecnico[] = [];

  idPlantaSeleccionada: number | null = null;
  idPeriodoSeleccionado: number | null = null;

  mostrarFormulario = false;
  actividadEditandoId: number | null = null;
  cargando = false;
  guardando = false;

  readonly EstadoActividad = EstadoActividad;

formulario: CrearActividadMantenimiento = this.formularioInicial();

  constructor(
    private actividadService: ActividadMantenimientoService,
    private plantaService: PlantaService,
    private periodoService: PeriodoSemanalService,
    private produccionService: ProduccionSemanalService,
    private tipoService: TipoMantenimientoService,
    private especialidadService: EspecialidadService,
    private tecnicoService: TecnicoService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

formularioInicial(): CrearActividadMantenimiento {
  return {
    idProduccion: 0,
    idTipoMantenimiento: 0,
    idEspecialidad: 0,
    idTecnico: 0,
    fechaActividad: '',
    descripcion: '',
    causa: null,
    tiempoReparacionHoras: 0,
    tiempoParadaHoras: 0
  };
}

  cargarDatosIniciales(): void {
    this.cargando = true;

    forkJoin({
      plantas: this.plantaService.obtenerActivas(),
      periodos: this.periodoService.obtenerTodos(),
      tipos: this.tipoService.obtenerActivos(),
      especialidades: this.especialidadService.obtenerActivas(),
      tecnicos: this.tecnicoService.obtenerActivos()
    }).subscribe({
      next: (respuesta) => {
        this.plantas = respuesta.plantas;
        this.periodos = respuesta.periodos;
        this.tiposMantenimiento = respuesta.tipos;
        this.especialidades = respuesta.especialidades;
        this.tecnicos = respuesta.tecnicos;

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.cargando = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible cargar los datos.',
          'error'
        );
      }
    });
  }

  cambiarFiltros(): void {
    this.actividades = [];
    this.producciones = [];

    if (!this.idPlantaSeleccionada || !this.idPeriodoSeleccionado) {
      this.cdr.detectChanges();
      return;
    }

    this.cargando = true;

    forkJoin({
      actividades: this.actividadService.obtenerPorPeriodoYPlanta(
        this.idPeriodoSeleccionado,
        this.idPlantaSeleccionada
      ),
      producciones: this.produccionService.obtenerPorPeriodoYPlanta(
        this.idPeriodoSeleccionado,
        this.idPlantaSeleccionada
      )
    }).subscribe({
      next: (respuesta) => {
        this.actividades = respuesta.actividades;
        this.producciones = respuesta.producciones;

        this.cargando = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        this.cargando = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible cargar las actividades.',
          'error'
        );
      }
    });
  }

  get periodoAbierto(): boolean {
    const periodo = this.periodos.find(
      p => p.idPeriodo === this.idPeriodoSeleccionado
    );

    return periodo?.estado === 1;
  }

  abrirFormulario(): void {
    if (!this.periodoAbierto) {
      Swal.fire(
        'Período cerrado',
        'Solo puedes registrar actividades en períodos abiertos.',
        'warning'
      );
      return;
    }

    this.actividadEditandoId = null;
    this.formulario = this.formularioInicial();
    this.mostrarFormulario = true;
  }

  editarActividad(actividad: ActividadMantenimiento): void {
    if (actividad.estado === EstadoActividad.Cancelada) {
      Swal.fire(
        'Actividad cancelada',
        'No puedes editar una actividad cancelada.',
        'warning'
      );
      return;
    }

    this.actividadEditandoId = actividad.idActividad;

  this.formulario = {
  idProduccion: actividad.idProduccion,
  idTipoMantenimiento: actividad.idTipoMantenimiento,
  idEspecialidad: actividad.idEspecialidad,
  idTecnico: actividad.idTecnico,
  fechaActividad: actividad.fechaActividad.substring(0, 16),
  descripcion: actividad.descripcion,
  causa: actividad.causa,
  tiempoReparacionHoras: actividad.tiempoReparacionHoras,
  tiempoParadaHoras: actividad.tiempoParadaHoras
};

    this.mostrarFormulario = true;
  }

  guardarActividad(): void {
    if (
      !this.formulario.idTipoMantenimiento ||
      !this.formulario.idEspecialidad ||
      !this.formulario.idTecnico ||
      !this.formulario.fechaActividad ||
      !this.formulario.descripcion.trim()
    ) {
      Swal.fire(
        'Datos incompletos',
        'Completa todos los campos obligatorios.',
        'warning'
      );
      return;
    }

    if (
      !this.actividadEditandoId &&
      !this.formulario.idProduccion
    ) {
      Swal.fire(
        'Selecciona una máquina',
        'Debes seleccionar una máquina para registrar la actividad.',
        'warning'
      );
      return;
    }

    this.guardando = true;

    if (this.actividadEditandoId) {
      const dto: ActualizarActividadMantenimiento = {
        idTipoMantenimiento: this.formulario.idTipoMantenimiento,
        idEspecialidad: this.formulario.idEspecialidad,
        idTecnico: this.formulario.idTecnico,
        fechaActividad: this.formulario.fechaActividad,
        descripcion: this.formulario.descripcion.trim(),
        causa: this.formulario.causa?.trim() || null,
        tiempoReparacionHoras: this.formulario.tiempoReparacionHoras,
        tiempoParadaHoras: this.formulario.tiempoParadaHoras,
        
      };

      this.actividadService.actualizar(
        this.actividadEditandoId,
        dto
      ).subscribe({
        next: () => {
          this.finalizarGuardado('Actividad actualizada correctamente.');
        },
        error: (error) => this.manejarErrorGuardado(error)
      });

    } else {
      const dto: CrearActividadMantenimiento = {
        idProduccion: this.formulario.idProduccion,
        idTipoMantenimiento: this.formulario.idTipoMantenimiento,
        idEspecialidad: this.formulario.idEspecialidad,
        idTecnico: this.formulario.idTecnico,
        fechaActividad: this.formulario.fechaActividad,
        descripcion: this.formulario.descripcion.trim(),
        causa: this.formulario.causa?.trim() || null,
        tiempoReparacionHoras: this.formulario.tiempoReparacionHoras,
        tiempoParadaHoras: this.formulario.tiempoParadaHoras
      };

      this.actividadService.crear(dto).subscribe({
        next: () => {
          this.finalizarGuardado('Actividad registrada correctamente.');
        },
        error: (error) => this.manejarErrorGuardado(error)
      });
    }
  }

  finalizarGuardado(mensaje: string): void {
    this.guardando = false;
    this.mostrarFormulario = false;
    this.actividadEditandoId = null;
    this.cdr.detectChanges();

    Swal.fire('Éxito', mensaje, 'success');
    this.cambiarFiltros();
  }

  manejarErrorGuardado(error: any): void {
    this.guardando = false;
    this.cdr.detectChanges();

    Swal.fire(
      'Error',
      error.error?.message || 'No fue posible guardar la actividad.',
      'error'
    );
  }

  cambiarEstadoActividad(actividad: ActividadMantenimiento): void {

  if (
    actividad.estado === EstadoActividad.Cancelada ||
    actividad.estado === EstadoActividad.Completada
  ) {
    Swal.fire(
      'Estado no modificable',
      'Las actividades completadas o canceladas no pueden cambiar de estado.',
      'warning'
    );

    return;
  }

  Swal.fire({
    title: 'Cambiar estado de actividad',
    text: `Actividad: ${actividad.codigoMaquina}`,
    input: 'select',
    inputOptions: {
      [EstadoActividad.Pendiente]: 'Pendiente',
      [EstadoActividad.EnProceso]: 'En proceso',
      [EstadoActividad.Completada]: 'Completada'
    },
    inputValue: String(actividad.estado),
    inputPlaceholder: 'Selecciona un estado',
    showCancelButton: true,
    confirmButtonText: 'Guardar estado',
    cancelButtonText: 'Cancelar',
    inputValidator: (valor) => {
      if (!valor) {
        return 'Debes seleccionar un estado.';
      }

      return null;
    }
  }).then((resultado) => {

    if (!resultado.isConfirmed || !resultado.value) {
      return;
    }

    const nuevoEstado = Number(resultado.value) as EstadoActividad;

    if (nuevoEstado === actividad.estado) {
      return;
    }

    this.actividadService.cambiarEstado(
      actividad.idActividad,
      nuevoEstado
    ).subscribe({
      next: () => {
        Swal.fire(
          'Estado actualizado',
          'El estado de la actividad fue actualizado correctamente.',
          'success'
        );

        this.cambiarFiltros();
      },
      error: (error) => {
        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible cambiar el estado.',
          'error'
        );
      }
    });
  });
}

  cancelarActividad(actividad: ActividadMantenimiento): void {
    if (actividad.estado === EstadoActividad.Cancelada) {
      return;
    }

    Swal.fire({
      title: '¿Cancelar actividad?',
      text: 'La actividad quedará marcada como cancelada.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Sí, cancelar',
      cancelButtonText: 'Volver',
      confirmButtonColor: '#dc3545'
    }).then((resultado) => {
      if (!resultado.isConfirmed) {
        return;
      }

      this.actividadService.cancelar(actividad.idActividad).subscribe({
        next: () => {
          Swal.fire(
            'Cancelada',
            'La actividad fue cancelada correctamente.',
            'success'
          );

          this.cambiarFiltros();
        },
        error: (error) => {
          Swal.fire(
            'Error',
            error.error?.message || 'No fue posible cancelar la actividad.',
            'error'
          );
        }
      });
    });
  }


  

  cerrarFormulario(): void {
    this.mostrarFormulario = false;
    this.actividadEditandoId = null;
    this.formulario = this.formularioInicial();
  }
get totalPendientes(): number {
  return this.actividades.filter(
    a => a.estado === EstadoActividad.Pendiente
  ).length;
}

get totalEnProceso(): number {
  return this.actividades.filter(
    a => a.estado === EstadoActividad.EnProceso
  ).length;
}

get totalCompletadas(): number {
  return this.actividades.filter(
    a => a.estado === EstadoActividad.Completada
  ).length;
}
  obtenerNombreEstado(estado: EstadoActividad): string {
    switch (estado) {
      case EstadoActividad.Pendiente:
        return 'Pendiente';
      case EstadoActividad.EnProceso:
        return 'En proceso';
      case EstadoActividad.Completada:
        return 'Completada';
      case EstadoActividad.Cancelada:
        return 'Cancelada';
      default:
        return 'Desconocido';
    }
  }

  obtenerClaseEstado(estado: EstadoActividad): string {
    switch (estado) {
      case EstadoActividad.Pendiente:
        return 'estado-pendiente';
      case EstadoActividad.EnProceso:
        return 'estado-proceso';
      case EstadoActividad.Completada:
        return 'estado-completada';
      case EstadoActividad.Cancelada:
        return 'estado-cancelada';
      default:
        return '';
    }
  }
}
