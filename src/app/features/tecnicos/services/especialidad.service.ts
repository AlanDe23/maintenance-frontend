import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs'; 
import { ApiConfigService } from '../../../core/services/api-config.service'

import { Especialidad } from '../models/especialidad.model';

@Injectable({
  providedIn: 'root'
})
export class EspecialidadService {

  private readonly http = inject(HttpClient);

      private readonly apiConfig = inject(ApiConfigService);

    private readonly apiUrl = `${this.apiConfig.apiUrl}/Especialidades`;  

  obtenerTodas(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(this.apiUrl);
  }

  obtenerActivas(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(`${this.apiUrl}/activas`);
  }

  obtenerPorId(id: number): Observable<Especialidad> {
    return this.http.get<Especialidad>(`${this.apiUrl}/${id}`);
  }
}