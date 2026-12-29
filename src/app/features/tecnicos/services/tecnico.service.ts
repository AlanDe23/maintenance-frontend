import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service'

import {
  Tecnico,
  CrearTecnico,
  ActualizarTecnico
} from '../models/tecnico.model';

@Injectable({
  providedIn: 'root'
})
export class TecnicoService {

  private readonly http = inject(HttpClient);
 
        private readonly apiConfig = inject(ApiConfigService);

    private readonly apiUrl = `${this.apiConfig.apiUrl}/Tecnicos`;  

  obtenerTodas(): Observable<Tecnico[]> {
    return this.http.get<Tecnico[]>(this.apiUrl);
  }

  obtenerPorId(id: number): Observable<Tecnico> {
    return this.http.get<Tecnico>(`${this.apiUrl}/${id}`);
  }

  obtenerActivos(): Observable<Tecnico[]> {
    return this.http.get<Tecnico[]>(`${this.apiUrl}/activos`);
  }

  crear(dto: CrearTecnico): Observable<Tecnico> {
    return this.http.post<Tecnico>(this.apiUrl, dto);
  }

  actualizar(id: number, dto: ActualizarTecnico): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  desactivar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/desactivar`, {});
  }
}