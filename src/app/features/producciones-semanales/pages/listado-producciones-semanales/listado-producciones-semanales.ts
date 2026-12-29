import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';
import Swal from 'sweetalert2';

import { ProduccionSemanalService } from '../../services/produccion-semanal.service';

import {
  ProduccionSemanal,
  GenerarProduccionSemanal,
  ActualizarHorasProgramadas
} from '../../models/produccion-semanal.model';

import { PlantaService } from '../../../plantas/services/planta.service';
import { Planta } from '../../../plantas/models/planta.model';

import { PeriodoSemanalService } from '../../../periodos-semanales/services/periodo-semanal.service';
import { PeriodoSemanal } from '../../../periodos-semanales/models/periodo-semanal.model';

@Component({
  selector: 'app-listado-producciones-semanales',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './listado-producciones-semanales.html',
  styleUrl: './listado-producciones-semanales.css'
})
export class ListadoProduccionesSemanales implements OnInit {

  plantas: Planta[] = [];
  periodos: PeriodoSemanal[] = [];
  producciones: ProduccionSemanal[] = [];

  plantaSeleccionada: number | null = null;
  periodoSeleccionado: number | null = null;

  cargandoDatos = false;
  cargandoProducciones = false;
  generando = false;

  constructor(
    private produccionSemanalService: ProduccionSemanalService,
    private plantaService: PlantaService,
    private periodoSemanalService: PeriodoSemanalService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarDatosIniciales();
  }

  cargarDatosIniciales(): void {
    this.cargandoDatos = true;

    forkJoin({
      plantas: this.plantaService.obtenerActivas(),
      periodos: this.periodoSemanalService.obtenerAbiertos()
    }).subscribe({
      next: (respuesta) => {
        this.plantas = respuesta.plantas;
        this.periodos = respuesta.periodos;

        this.cargandoDatos = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar los filtros:', error);

        this.cargandoDatos = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          'No fue posible cargar las plantas y los períodos.',
          'error'
        );
      }
    });
  }

  cargarProducciones(): void {
    if (!this.plantaSeleccionada || !this.periodoSeleccionado) {
      this.producciones = [];
      return;
    }

    this.cargandoProducciones = true;

    this.produccionSemanalService.obtenerPorPeriodoYPlanta(
      this.periodoSeleccionado,
      this.plantaSeleccionada
    ).subscribe({
      next: (respuesta) => {
        this.producciones = respuesta;
        this.cargandoProducciones = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar las producciones:', error);

        this.producciones = [];
        this.cargandoProducciones = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          'No fue posible cargar las producciones semanales.',
          'error'
        );
      }
    });
  }

  cambiarFiltros(): void {
    this.producciones = [];
    this.cargarProducciones();
  }

  generarProducciones(): void {
    if (!this.plantaSeleccionada || !this.periodoSeleccionado) {
      Swal.fire(
        'Atención',
        'Debes seleccionar una planta y un período semanal.',
        'warning'
      );
      return;
    }

    Swal.fire({
      title: '¿Generar producciones semanales?',
      text: 'Se generarán los registros de producción para las máquinas activas de la planta seleccionada.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Sí, generar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#198754'
    }).then(resultado => {
      if (resultado.isConfirmed) {
        const dto: GenerarProduccionSemanal = {
          idPeriodo: this.periodoSeleccionado!,
          idPlanta: this.plantaSeleccionada!
        };

        this.registrarGeneracion(dto);
      }
    });
  }

  registrarGeneracion(dto: GenerarProduccionSemanal): void {
    this.generando = true;

    this.produccionSemanalService.generar(dto).subscribe({
      next: () => {
        this.generando = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Generado',
          'Las producciones semanales fueron generadas correctamente.',
          'success'
        );

        this.cargarProducciones();
      },
      error: (error) => {
        console.error('Error al generar las producciones:', error);

        this.generando = false;
        this.cdr.detectChanges();

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible generar las producciones semanales.',
          'error'
        );
      }
    });
  }

  editarHorasProgramadas(produccion: ProduccionSemanal): void {
    Swal.fire({
      title: 'Actualizar horas programadas',
      html: `
        <div class="text-start">
          <p class="mb-2">
            <strong>${this.escaparHtml(produccion.codigoMaquina)} - 
            ${this.escaparHtml(produccion.nombreMaquina)}</strong>
          </p>

          <label class="form-label">Horas programadas</label>
          <input
            id="horasProgramadas"
            type="number"
            class="form-control"
            min="0"
            max="168"
            step="0.5"
            value="${produccion.horasProgramadas}"
          >

          <label class="form-label mt-3">Motivo del cambio</label>
          <textarea
            id="motivo"
            class="form-control"
            maxlength="500"
            placeholder="Indica el motivo del cambio (opcional)"
          ></textarea>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Actualizar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#198754',
      preConfirm: () => {
        const horas = Number(
          (document.getElementById('horasProgramadas') as HTMLInputElement).value
        );

        const motivo = (
          document.getElementById('motivo') as HTMLTextAreaElement
        ).value.trim();

        if (!Number.isFinite(horas) || horas < 0 || horas > 168) {
          Swal.showValidationMessage(
            'Las horas deben estar entre 0 y 168.'
          );
          return false;
        }

        return {
          horasProgramadas: horas,
          motivo: motivo || null
        };
      }
    }).then(resultado => {
      if (resultado.isConfirmed && resultado.value) {
        this.actualizarHoras(
          produccion.idProduccion,
          resultado.value
        );
      }
    });
  }

  actualizarHoras(
    id: number,
    dto: ActualizarHorasProgramadas
  ): void {
    this.produccionSemanalService.actualizarHorasProgramadas(
      id,
      dto
    ).subscribe({
      next: () => {
        Swal.fire(
          'Actualizado',
          'Las horas programadas fueron actualizadas correctamente.',
          'success'
        );

        this.cargarProducciones();
      },
      error: (error) => {
        console.error('Error al actualizar las horas:', error);

        Swal.fire(
          'Error',
          error.error?.message || 'No fue posible actualizar las horas programadas.',
          'error'
        );
      }
    });
  }

  get totalMaquinas(): number {
    return this.producciones.length;
  }

  get totalHorasProgramadas(): number {
    return this.producciones.reduce(
      (total, produccion) => total + produccion.horasProgramadas,
      0
    );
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
}
