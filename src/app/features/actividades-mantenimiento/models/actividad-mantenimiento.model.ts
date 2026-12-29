export enum EstadoActividad {
  Pendiente = 1,
  EnProceso = 2,
  Completada = 3,
  Cancelada = 4
}

export interface ActividadMantenimiento {
  idActividad: number;
  idProduccion: number;
  idPeriodo: number;
  idMaquina: number;
  codigoMaquina: string;
  nombreMaquina: string;
  idTipoMantenimiento: number;
  nombreTipoMantenimiento: string;
  idEspecialidad: number;
  nombreEspecialidad: string;
  idTecnico: number;
  nombreTecnico: string;
  fechaActividad: string;
  descripcion: string;
  causa: string | null;
  tiempoReparacionHoras: number;
  tiempoParadaHoras: number;
  estado: EstadoActividad;
}

export interface CrearActividadMantenimiento {
  idProduccion: number;
  idTipoMantenimiento: number;
  idEspecialidad: number;
  idTecnico: number;
  fechaActividad: string;
  descripcion: string;
  causa: string | null;
  tiempoReparacionHoras: number;
  tiempoParadaHoras: number;
}

export interface ActualizarActividadMantenimiento {
  idTipoMantenimiento: number;
  idEspecialidad: number;
  idTecnico: number;
  fechaActividad: string;
  descripcion: string;
  causa: string | null;
  tiempoReparacionHoras: number;
  tiempoParadaHoras: number;
}