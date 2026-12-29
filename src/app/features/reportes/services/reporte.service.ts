import { Injectable ,inject  } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ReporteSemanalPlanta } from '../models/reporte.model';
import { ApiConfigService } from '../../../core/services/api-config.service'

@Injectable({
  providedIn: 'root'
})
export class ReporteService {


    private readonly apiConfig = inject(ApiConfigService);

    private readonly apiUrl = `${this.apiConfig.apiUrl}/Reportes`;  

  constructor(private http: HttpClient) {}

  obtenerReporteSemanal(
    idPlanta: number,
    idPeriodo: number
  ): Observable<ReporteSemanalPlanta> {

    return this.http.get<ReporteSemanalPlanta>(
      `${this.apiUrl}/semanal/planta/${idPlanta}/periodo/${idPeriodo}`
    );
  }

  descargarReporteExcel(
    idPlanta: number,
    idPeriodo: number
  ): Observable<Blob> {

    return this.http.get(
      `${this.apiUrl}/semanal/planta/${idPlanta}/periodo/${idPeriodo}/excel`,
      { responseType: 'blob' }
    );
  }
}