
export interface TipoMantenimiento {
  idTipoMantenimiento: number;
  nombre: string;
  descripcion: string | null;
  activo: boolean;
}

export interface CrearTipoMantenimiento {
  nombre: string;
  descripcion: string | null;
}

export interface ActualizarTipoMantenimiento {
  nombre: string;
  descripcion: string | null;
}
