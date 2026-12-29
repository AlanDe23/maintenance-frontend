
export interface ReporteSemanalPlanta {
  idPeriodo: number;
  idPlanta: number;
  codigoPlanta: string;
  nombrePlanta: string;

  nivelServicioPorcentaje: number | null;
  cumpleNivelServicio: boolean | null;

  fechaInicio: string;
  fechaFin: string;

  totalMaquinas: number;
  totalHorasProgramadas: number;
  totalActividades: number;

  totalTiempoReparacionHoras: number;
  totalTiempoParadaHoras: number;

  disponibilidadPorcentaje: number | null;

  maquinas: ReporteMaquina[];
}

export interface ReporteMaquina {
  idMaquina: number;
  codigoMaquina: string;
  nombreMaquina: string;

  horasProgramadas: number;

  cumpleNivelServicio: boolean | null;
  nivelServicioPorcentaje: number | null;

  causas: string;

  totalActividades: number;

  tiempoReparacionHoras: number;
  tiempoParadaHoras: number;

  disponibilidadPorcentaje: number | null;

  actividades: ReporteActividad[];
}

export interface ReporteActividad {
  idActividad: number;
  tipoMantenimiento: string;
  especialidad: string;
  tecnico: string;
  fechaActividad: string;
  descripcion: string;
  causa: string | null;
  tiempoReparacionHoras: number;
  tiempoParadaHoras: number;
  estado: string;
}
