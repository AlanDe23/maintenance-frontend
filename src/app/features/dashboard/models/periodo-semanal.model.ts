// Respuesta de un período semanal.
export interface PeriodoSemanal {

  idPeriodo: number;

  fechaInicio: string;

  fechaFin: string;

  // EstadoPeriodo es un enum numérico en C#.
  estado: number;

}