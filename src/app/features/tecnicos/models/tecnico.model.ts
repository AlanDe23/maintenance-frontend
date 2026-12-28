
export interface Tecnico {
  idTecnico: number;
  idEspecialidad: number;
  nombre: string;
  telefono: string | null;
  activo: boolean;
}

export interface CrearTecnico {
  nombre: string;
  idEspecialidad: number;
  telefono: string | null;
}

export interface ActualizarTecnico {
  nombre: string;
  idEspecialidad: number;
  telefono: string | null;
}
