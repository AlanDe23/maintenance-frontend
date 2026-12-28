
export interface Maquina {
  idMaquina: number;
  idPlanta: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
}

export interface CrearMaquina {
  idPlanta: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export interface ActualizarMaquina {
  codigo: string;
  nombre: string;
  descripcion: string | null;
}
