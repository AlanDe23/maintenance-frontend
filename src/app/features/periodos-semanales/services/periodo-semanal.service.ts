import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  PeriodoSemanal,
  CrearPeriodoSemanal
} from '../models/periodo-semanal.model';

import { ApiConfigService } from '../../../core/services/api-config.service'

@Injectable({
  providedIn: 'root'
})
export class PeriodoSemanalService {

  private readonly http = inject(HttpClient);

  private readonly apiConfig = inject(ApiConfigService);

private readonly apiUrl = `${this.apiConfig.apiUrl}/PeriodosSemanales`;

  obtenerTodos(): Observable<PeriodoSemanal[]> {
    return this.http.get<PeriodoSemanal[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<PeriodoSemanal> {
    return this.http.get<PeriodoSemanal>(`${this.apiUrl}/${id}`);
  }

  obtenerAbiertos(): Observable<PeriodoSemanal[]> {
    return this.http.get<PeriodoSemanal[]>(`${this.apiUrl}/abiertos`);
  }

  obtenerCerrados(): Observable<PeriodoSemanal[]> {
    return this.http.get<PeriodoSemanal[]>(`${this.apiUrl}/cerrados`);
  }

  crear(dto: CrearPeriodoSemanal): Observable<PeriodoSemanal> {
    return this.http.post<PeriodoSemanal>(this.apiUrl, dto);
  }

  cerrar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/cerrar`, {});
  }
}