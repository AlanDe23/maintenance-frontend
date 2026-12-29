
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service'

import {
  Maquina,
  CrearMaquina,
  ActualizarMaquina
} from '../models/maquina.model';

@Injectable({
  providedIn: 'root'
})
export class MaquinaService {

  private readonly http = inject(HttpClient);

   private readonly apiConfig = inject(ApiConfigService);

private readonly apiUrl = `${this.apiConfig.apiUrl}/Maquinas`;




  // Consultar todas las máquinas.
  obtenerTodas(): Observable<Maquina[]> {
    return this.http.get<Maquina[]>(this.apiUrl);
  }

  // Consultar una máquina por su ID.
  obtenerPorId(id: number): Observable<Maquina> {
    return this.http.get<Maquina>(`${this.apiUrl}/${id}`);
  }

  // Consultar las máquinas de una planta.
  obtenerPorPlanta(idPlanta: number): Observable<Maquina[]> {
    return this.http.get<Maquina[]>(
      `${this.apiUrl}/planta/${idPlanta}`
    );
  }

  // Consultar las máquinas activas de una planta.
  obtenerActivasPorPlanta(idPlanta: number): Observable<Maquina[]> {
    return this.http.get<Maquina[]>(
      `${this.apiUrl}/planta/${idPlanta}/activas`
    );
  }

  // Registrar una máquina.
  crear(dto: CrearMaquina): Observable<Maquina> {
    return this.http.post<Maquina>(this.apiUrl, dto);
  }

  // Actualizar una máquina.
  actualizar(id: number, dto: ActualizarMaquina): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  // Desactivar una máquina.
  desactivar(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/desactivar`,
      {}
    );
  }

}
