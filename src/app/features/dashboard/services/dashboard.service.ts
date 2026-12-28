
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import { DashboardMantenimiento } from '../models/dashboard.model';
import { Planta } from '../models/planta.model';
import { PeriodoSemanal } from '../models/periodo-semanal.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {

  private readonly http = inject(HttpClient);

  private readonly apiUrl = 'https://localhost:7275/api';

  // Obtener las plantas activas.
  obtenerPlantasActivas(): Observable<Planta[]> {
    return this.http.get<Planta[]>(
      `${this.apiUrl}/Plantas/activas`
    );
  }

  // Obtener todos los períodos semanales.
  obtenerPeriodos(): Observable<PeriodoSemanal[]> {
    return this.http.get<PeriodoSemanal[]>(
      `${this.apiUrl}/PeriodosSemanales`
    );
  }

  // Obtener los indicadores del Dashboard por período y planta.
  obtenerPorPeriodoYPlanta(
    idPeriodo: number,
    idPlanta: number
  ): Observable<DashboardMantenimiento> {

    return this.http.get<DashboardMantenimiento>(
      `${this.apiUrl}/Dashboard/periodo/${idPeriodo}/planta/${idPlanta}`
    );
  }
}
