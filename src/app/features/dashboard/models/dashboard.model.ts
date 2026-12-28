// Respuesta del Dashboard de mantenimiento.
export interface DashboardMantenimiento {

  idPeriodo: number;

  idPlanta: number;

  nombrePlanta: string;

  fechaInicio: string;

  fechaFin: string;

  totalMaquinas: number;

  totalHorasProgramadas: number;

  totalActividades: number;

  actividadesPendientes: number;

  actividadesEnProceso: number;

  actividadesCompletadas: number;

  actividadesCanceladas: number;

  totalTiempoReparacionHoras: number;

  totalTiempoParadaHoras: number;

  // Puede ser null cuando no existen horas programadas.
  disponibilidadPorcentaje: number | null;

}