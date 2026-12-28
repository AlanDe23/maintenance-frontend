// Respuesta de una planta.
export interface Planta {

  idPlanta: number;

  codigo: string;

  nombre: string;

  descripcion: string | null;

  activa: boolean;

}