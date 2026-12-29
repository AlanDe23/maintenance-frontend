
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { ApiConfigService } from '../../../core/services/api-config.service'

import {
  Planta,
  CrearPlanta,
  ActualizarPlanta
} from '../models/planta.model';

@Injectable({
  providedIn: 'root'
})
export class PlantaService {

  private readonly http = inject(HttpClient);

    private readonly apiConfig = inject(ApiConfigService);

    private readonly apiUrl = `${this.apiConfig.apiUrl}/Plantas`;

  // Obtener todas las plantas.
  obtenerTodas(): Observable<Planta[]> {
    return this.http.get<Planta[]>(this.apiUrl);
  }

  // Obtener solamente las plantas activas.
  obtenerActivas(): Observable<Planta[]> {
    return this.http.get<Planta[]>(`${this.apiUrl}/activas`);
  }

  // Obtener una planta por su identificador.
  obtenerPorId(id: number): Observable<Planta> {
    return this.http.get<Planta>(`${this.apiUrl}/${id}`);
  }

  // Registrar una nueva planta.
  crear(dto: CrearPlanta): Observable<Planta> {
    return this.http.post<Planta>(this.apiUrl, dto);
  }

  // Actualizar una planta existente.
  actualizar(id: number, dto: ActualizarPlanta): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  // Desactivar una planta.
  desactivar(id: number): Observable<void> {
    return this.http.patch<void>(
      `${this.apiUrl}/${id}/desactivar`,
      {}
    );
  }
}
