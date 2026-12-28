
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';

import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { DashboardService } from '../services/dashboard.service';
import { DashboardMantenimiento } from '../models/dashboard.model';
import { Planta } from '../models/planta.model';
import { PeriodoSemanal } from '../models/periodo-semanal.model';

@Component({
  selector: 'app-dashboard',
  imports: [FormsModule],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit {

  private readonly dashboardService = inject(DashboardService);
  private readonly cdr = inject(ChangeDetectorRef);

  plantas: Planta[] = [];
  periodos: PeriodoSemanal[] = [];

  idPlantaSeleccionada: number | null = null;
  idPeriodoSeleccionado: number | null = null;

  dashboard: DashboardMantenimiento | null = null;

  cargandoFiltros = false;
  cargandoDashboard = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarFiltros();
  }

  cargarFiltros(): void {

    this.cargandoFiltros = true;
    this.mensajeError = '';

    forkJoin({
      plantas: this.dashboardService.obtenerPlantasActivas(),
      periodos: this.dashboardService.obtenerPeriodos()
    }).subscribe({

      next: (resultado) => {

        this.plantas = resultado.plantas;
        this.periodos = resultado.periodos;

        this.cargandoFiltros = false;

        console.log('Plantas recibidas:', this.plantas);
        console.log('Períodos recibidos:', this.periodos);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar los filtros:', error);

        this.mensajeError = 'No fue posible cargar los filtros.';
        this.cargandoFiltros = false;

        this.cdr.detectChanges();
      }
    });
  }

  consultarDashboard(): void {

    if (
      this.idPlantaSeleccionada === null ||
      this.idPeriodoSeleccionado === null
    ) {
      this.dashboard = null;
      this.mensajeError = '';
      return;
    }

    this.cargandoDashboard = true;
    this.mensajeError = '';
    this.dashboard = null;

    this.dashboardService.obtenerPorPeriodoYPlanta(
      this.idPeriodoSeleccionado,
      this.idPlantaSeleccionada
    ).subscribe({

      next: (resultado) => {

        this.dashboard = resultado;
        this.cargandoDashboard = false;

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error al consultar el Dashboard:', error);

        this.mensajeError = 'No fue posible consultar los indicadores.';
        this.cargandoDashboard = false;

        this.cdr.detectChanges();
      }
    });
  }
}
