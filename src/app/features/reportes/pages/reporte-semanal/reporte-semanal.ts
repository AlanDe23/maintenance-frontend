import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { DashboardService } from '../../../dashboard/services/dashboard.service';
import { Planta } from '../../../dashboard/models/planta.model';
import { PeriodoSemanal } from '../../../dashboard/models/periodo-semanal.model';

import { ReporteService } from '../../services/reporte.service';
import { ReporteSemanalPlanta } from '../../models/reporte.model';

@Component({
  selector: 'app-reporte-semanal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './reporte-semanal.html',
  styleUrl: './reporte-semanal.css'
})
export class ReporteSemanal implements OnInit {

  plantas: Planta[] = [];
  periodos: PeriodoSemanal[] = [];

  idPlanta: number | null = null;
  idPeriodo: number | null = null;

  reporte: ReporteSemanalPlanta | null = null;

  cargandoFiltros = false;
  cargandoReporte = false;
  descargandoExcel = false;

  constructor(
    private dashboardService: DashboardService,
    private reporteService: ReporteService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.cargarFiltros();
  }

  cargarFiltros(): void {
    this.cargandoFiltros = true;

    forkJoin({
      plantas: this.dashboardService.obtenerPlantasActivas(),
      periodos: this.dashboardService.obtenerPeriodos()
    }).subscribe({
      next: (resultado) => {
        this.plantas = resultado.plantas;
        this.periodos = resultado.periodos;

        this.cargandoFiltros = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al cargar los filtros:', error);

        this.cargandoFiltros = false;
        this.cdr.detectChanges();
      }
    });
  }

  consultarReporte(): void {
    if (this.idPlanta === null || this.idPeriodo === null) {
      return;
    }

    this.cargandoReporte = true;
    this.reporte = null;

    this.reporteService.obtenerReporteSemanal(
      this.idPlanta,
      this.idPeriodo
    ).subscribe({
      next: (resultado) => {
        this.reporte = resultado;
        this.cargandoReporte = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al consultar el reporte:', error);

        this.cargandoReporte = false;
        this.cdr.detectChanges();
      }
    });
  }

  descargarExcel(): void {
    if (this.idPlanta === null || this.idPeriodo === null) {
      return;
    }

    this.descargandoExcel = true;

    this.reporteService.descargarReporteExcel(
      this.idPlanta,
      this.idPeriodo
    ).subscribe({
      next: (archivo) => {
        const url = window.URL.createObjectURL(archivo);
        const enlace = document.createElement('a');

        enlace.href = url;
        enlace.download =
          `Reporte_Mantenimiento_Planta_${this.idPlanta}_${this.idPeriodo}.xlsx`;

        enlace.click();

        window.URL.revokeObjectURL(url);

        this.descargandoExcel = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error al descargar el Excel:', error);

        this.descargandoExcel = false;
        this.cdr.detectChanges();
      }
    });
  }
}