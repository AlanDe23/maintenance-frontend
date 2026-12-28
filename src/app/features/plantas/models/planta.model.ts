
export interface Planta {
  idPlanta: number;
  codigo: string;
  nombre: string;
  descripcion: string | null;
  activa: boolean;
}

export interface CrearPlanta {
  codigo: string;
  nombre: string;
  descripcion: string | null;
}

export interface ActualizarPlanta {
  codigo: string;
  nombre: string;
  descripcion: string | null;
}
