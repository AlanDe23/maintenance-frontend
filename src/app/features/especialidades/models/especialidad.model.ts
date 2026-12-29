export interface Especialidad {
  idEspecialidad: number;
  nombre: string;
  activa: boolean;
}

export interface CrearEspecialidad {
  nombre: string;
}

export interface ActualizarEspecialidad {
  nombre: string;
}