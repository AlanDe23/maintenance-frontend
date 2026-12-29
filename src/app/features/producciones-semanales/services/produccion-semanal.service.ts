import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

import {
  ProduccionSemanal,
  GenerarProduccionSemanal,
  ActualizarHorasProgramadas
} from '../models/produccion-semanal.model';

@Injectable({
  providedIn: 'root'
})
export class ProduccionSemanalService {

  private apiUrl = 'https://localhost:7275/api/ProduccionesSemanales';

  constructor(private http: HttpClient) {}

  obtenerPorId(id: number): Observable<ProduccionSemanal> {
    return this.http.get<ProduccionSemanal>(`${this.apiUrl}/${id}`);
  }

  obtenerPorPeriodo(idPeriodo: number): Observable<ProduccionSemanal[]> {
    return this.http.get<ProduccionSemanal[]>(
      `${this.apiUrl}/periodo/${idPeriodo}`
    );
  }

  obtenerPorPeriodoYPlanta(
    idPeriodo: number,
    idPlanta: number
  ): Observable<ProduccionSemanal[]> {
    return this.http.get<ProduccionSemanal[]>(
      `${this.apiUrl}/periodo/${idPeriodo}/planta/${idPlanta}`
    );
  }

  obtenerPorMaquina(idMaquina: number): Observable<ProduccionSemanal[]> {
    return this.http.get<ProduccionSemanal[]>(
      `${this.apiUrl}/maquina/${idMaquina}`
    );
  }

  generar(dto: GenerarProduccionSemanal): Observable<ProduccionSemanal[]> {
    return this.http.post<ProduccionSemanal[]>(
      `${this.apiUrl}/generar`,
      dto
    );
  }

  actualizarHorasProgramadas(
    id: number,
    dto: ActualizarHorasProgramadas
  ): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/horas-programadas`,
      dto
    );
  }
}