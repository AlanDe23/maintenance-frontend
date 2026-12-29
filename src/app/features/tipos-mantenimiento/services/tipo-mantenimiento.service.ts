import { Injectable , inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiConfigService } from '../../../core/services/api-config.service'
import {
  TipoMantenimiento,
  CrearTipoMantenimiento,
  ActualizarTipoMantenimiento
} from '../models/tipo-mantenimiento.model';

@Injectable({
  providedIn: 'root'
})
export class TipoMantenimientoService {



     private readonly apiConfig = inject(ApiConfigService);

    private readonly apiUrl = `${this.apiConfig.apiUrl}/TiposMantenimiento`;



  constructor(private http: HttpClient) {}

  obtenerTodos(): Observable<TipoMantenimiento[]> {
    return this.http.get<TipoMantenimiento[]>(this.apiUrl);
  }

  obtenerActivos(): Observable<TipoMantenimiento[]> {
    return this.http.get<TipoMantenimiento[]>(`${this.apiUrl}/activos`);
  }

  obtenerPorId(id: number): Observable<TipoMantenimiento> {
    return this.http.get<TipoMantenimiento>(`${this.apiUrl}/${id}`);
  }

  crear(dto: CrearTipoMantenimiento): Observable<TipoMantenimiento> {
    return this.http.post<TipoMantenimiento>(this.apiUrl, dto);
  }

  actualizar(id: number, dto: ActualizarTipoMantenimiento): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}`, dto);
  }

  desactivar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/desactivar`, {});
  }
}