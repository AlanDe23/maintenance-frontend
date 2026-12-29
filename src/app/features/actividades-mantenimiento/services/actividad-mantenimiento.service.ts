import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { EstadoActividad } from '../models/actividad-mantenimiento.model';
import {
  ActividadMantenimiento,
  CrearActividadMantenimiento,
  ActualizarActividadMantenimiento
} from '../models/actividad-mantenimiento.model';

@Injectable({
  providedIn: 'root'
})
export class ActividadMantenimientoService {

  private readonly apiUrl =
    'https://localhost:7275/api/ActividadesMantenimiento';

  constructor(private http: HttpClient) {}

  obtenerPorId(id: number): Observable<ActividadMantenimiento> {
    return this.http.get<ActividadMantenimiento>(`${this.apiUrl}/${id}`);
  }

  obtenerPorProduccion(idProduccion: number): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/produccion/${idProduccion}`
    );
  }

  obtenerPorPeriodo(idPeriodo: number): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/periodo/${idPeriodo}`
    );
  }

  obtenerPorPeriodoYPlanta(
    idPeriodo: number,
    idPlanta: number
  ): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/periodo/${idPeriodo}/planta/${idPlanta}`
    );
  }

  obtenerPorMaquina(idMaquina: number): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/maquina/${idMaquina}`
    );
  }

  obtenerPorTecnico(idTecnico: number): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/tecnico/${idTecnico}`
    );
  }

  obtenerPorEstado(estado: number): Observable<ActividadMantenimiento[]> {
    return this.http.get<ActividadMantenimiento[]>(
      `${this.apiUrl}/estado/${estado}`
    );
  }

  crear(dto: CrearActividadMantenimiento): Observable<ActividadMantenimiento> {
    return this.http.post<ActividadMantenimiento>(this.apiUrl, dto);
  }

  actualizar(
    id: number,
    dto: ActualizarActividadMantenimiento
  ): Observable<ActividadMantenimiento> {
    return this.http.put<ActividadMantenimiento>(`${this.apiUrl}/${id}`, dto);
  }

  cancelar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${id}/cancelar`, {});
  } 

cambiarEstado(
  id: number,
  estado: EstadoActividad
): Observable<void> {
  return this.http.patch<void>(
    `${this.apiUrl}/${id}/estado`,
    { estado }
  );
}

}