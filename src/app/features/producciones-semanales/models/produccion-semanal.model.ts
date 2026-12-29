export interface ProduccionSemanal {
  idProduccion: number;
  idPeriodo: number;
  idMaquina: number;
  codigoMaquina: string;
  nombreMaquina: string;
  horasProgramadas: number;
}

export interface GenerarProduccionSemanal {
  idPeriodo: number;
  idPlanta: number;
}

export interface ActualizarHorasProgramadas {
  horasProgramadas: number;
  motivo: string | null;
}