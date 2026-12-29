
export interface PeriodoSemanal {
  idPeriodo: number;
  fechaInicio: string;
  fechaFin: string;
  estado: EstadoPeriodo;
}

export interface CrearPeriodoSemanal {
  fechaInicio: string;
}

export enum EstadoPeriodo {
  Abierto = 1,
  Cerrado = 2
}