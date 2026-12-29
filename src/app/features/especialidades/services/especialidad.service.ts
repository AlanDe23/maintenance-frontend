import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { ApiConfigService } from '../../../core/services/api-config.service'

import {
  Especialidad,
  CrearEspecialidad,
  ActualizarEspecialidad
} from '../models/especialidad.model';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadService {

  private readonly http = inject(HttpClient);

  
 private readonly apiConfig = inject(ApiConfigService);

private readonly apiUrl = `${this.apiConfig.apiUrl}/Especialidades`;

  // Obtener todas las especialidades.
  obtenerTodas(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(this.apiUrl);
  }

  // Obtener especialidades activas.
  obtenerActivas(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(`${this.apiUrl}/activas`);
  }

  // Obtener una especialidad por ID.
  obtenerPorId(id: number): Observable<Especialidad> {
    return this.http.get<Especialidad>(`${this.apiUrl}/${id}`);
  }

  // Crear una especialidad.
  crear(dto: CrearEspecialidad): Observable<Especialidad> {
    return this.http.post<Especialidad>(this.apiUrl, dto);
  }

  // Actualizar una especialidad.
  actualizar(id: number, dto: ActualizarEspecialidad): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  // Desactivar una especialidad.
  desactivar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/desactivar`, {});
  }
}