
import {
  Component,
  OnInit,
  ChangeDetectorRef,
  inject
} from '@angular/core';  

import Swal from 'sweetalert2';
import { CrearMaquina , ActualizarMaquina  } from '../../models/maquina.model';

import { forkJoin } from 'rxjs';

import { MaquinaService } from '../../services/maquina.service';
import { Maquina } from '../../models/maquina.model';

import { PlantaService } from '../../../plantas/services/planta.service';
import { Planta } from '../../../plantas/models/planta.model';

@Component({
  selector: 'app-listado-maquinas',
  imports: [],
  templateUrl: './listado-maquinas.html',
  styleUrl: './listado-maquinas.css'
})
export class ListadoMaquinas implements OnInit {

  private readonly maquinaService = inject(MaquinaService);
  private readonly plantaService = inject(PlantaService);
  private readonly cdr = inject(ChangeDetectorRef);

  maquinas: Maquina[] = [];
  plantas: Planta[] = [];

  cargando = false;
  mensajeError = '';

  ngOnInit(): void {
    this.cargarDatos();
  }

  // Consultar máquinas y plantas.
  cargarDatos(): void {

    this.cargando = true;
    this.mensajeError = '';

    this.cdr.detectChanges();

    forkJoin({
      maquinas: this.maquinaService.obtenerTodas(),
      plantas: this.plantaService.obtenerTodas()
    }).subscribe({

      next: (resultado) => {

        this.maquinas = resultado.maquinas;
        this.plantas = resultado.plantas;

        this.cargando = false;

        console.log('Máquinas recibidas:', this.maquinas);
        console.log('Plantas recibidas:', this.plantas);

        this.cdr.detectChanges();
      },

      error: (error) => {

        console.error('Error al cargar los datos:', error);

        this.mensajeError =
          error.status === 401 || error.status === 403
            ? 'No tienes autorización para consultar las máquinas.'
            : 'No fue posible cargar las máquinas.';

        this.cargando = false;

        this.cdr.detectChanges();
      }

    });

  }  

  obtenerNombrePlanta(idPlanta: number): string {

    const planta = this.plantas.find(
      p => p.idPlanta === idPlanta
    );

    return planta ? planta.nombre : 'Planta no encontrada';
  } 




  // Mostrar formulario para registrar una máquina.
async crearMaquina(): Promise<void> {
  const plantasActivas = this.plantas.filter(p => p.activa);

  if (plantasActivas.length === 0) {
    await Swal.fire({
      icon: 'warning',
      title: 'No hay plantas disponibles',
      text: 'Debes tener al menos una planta activa para registrar una máquina.'
    });

    return;
  }

  const opcionesPlantas = plantasActivas
    .map(planta => `
      <option value="${planta.idPlanta}">
        ${this.escaparHtml(planta.codigo)} - ${this.escaparHtml(planta.nombre)}
      </option>
    `)
    .join('');

  const resultado = await Swal.fire({
    title: 'Nueva máquina',
    html: `
      <div class="text-start">
        <label class="form-label">Planta</label>
        <select id="idPlanta" class="form-select mb-3">
          <option value="">Selecciona una planta</option>
          ${opcionesPlantas}
        </select>

        <label class="form-label">Código</label>
        <input id="codigo" class="form-control mb-3"
          maxlength="30" placeholder="Ej. MAQ-001">

        <label class="form-label">Nombre</label>
        <input id="nombre" class="form-control mb-3"
          maxlength="150" placeholder="Nombre de la máquina">

        <label class="form-label">Descripción</label>
        <textarea id="descripcion" class="form-control"
          rows="3" placeholder="Descripción opcional"></textarea>
      </div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Registrar',
    cancelButtonText: 'Cancelar',
    focusConfirm: false,
    preConfirm: () => {
      const idPlanta = (
        document.getElementById('idPlanta') as HTMLSelectElement
      ).value;

      const codigo = (
        document.getElementById('codigo') as HTMLInputElement
      ).value.trim();

      const nombre = (
        document.getElementById('nombre') as HTMLInputElement
      ).value.trim();

      const descripcion = (
        document.getElementById('descripcion') as HTMLTextAreaElement
      ).value.trim();

      if (!idPlanta || !codigo || !nombre) {
        Swal.showValidationMessage(
          'Selecciona una planta e introduce el código y el nombre.'
        );
        return;
      }

      return {
        idPlanta: Number(idPlanta),
        codigo,
        nombre,
        descripcion: descripcion || null
      } as CrearMaquina;
    }
  });

  if (resultado.isConfirmed && resultado.value) {
    this.registrarMaquina(resultado.value);
  }
}

// Evitar que los datos de texto se interpreten como HTML.
private escaparHtml(texto: string): string {
  return texto
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}  


// Registrar una máquina en el sistema.
registrarMaquina(dto: CrearMaquina): void {
  this.maquinaService.crear(dto).subscribe({
    next: async () => {
      await Swal.fire({
        icon: 'success',
        title: 'Máquina registrada',
        text: 'La máquina se registró correctamente.',
        confirmButtonText: 'Aceptar'
      });

      this.cargarDatos();
    },
    error: (error) => {
      console.error('Error al registrar la máquina:', error);

      Swal.fire({
        icon: 'error',
        title: 'No se pudo registrar',
        text: error.error?.message ||
          'Ocurrió un error al intentar registrar la máquina.'
      });
    }
  });
}  


// Mostrar formulario para editar una máquina.
async editarMaquina(maquina: Maquina): Promise<void> {

  const resultado = await Swal.fire({
    title: 'Editar máquina',
    html: `
      <div class="text-start">

        <label class="form-label">Código</label>
        <input
          id="codigo"
          class="form-control mb-3"
          maxlength="30"
          value="${this.escaparHtml(maquina.codigo)}"
        >

        <label class="form-label">Nombre</label>
        <input
          id="nombre"
          class="form-control mb-3"
          maxlength="150"
          value="${this.escaparHtml(maquina.nombre)}"
        >

        <label class="form-label">Descripción</label>
        <textarea
          id="descripcion"
          class="form-control"
          rows="3"
        >${this.escaparHtml(maquina.descripcion || '')}</textarea>

      </div>
    `,
    showCancelButton: true,
    confirmButtonText: 'Guardar cambios',
    cancelButtonText: 'Cancelar',
    focusConfirm: false,

    preConfirm: () => {

      const codigo = (
        document.getElementById('codigo') as HTMLInputElement
      ).value.trim();

      const nombre = (
        document.getElementById('nombre') as HTMLInputElement
      ).value.trim();

      const descripcion = (
        document.getElementById('descripcion') as HTMLTextAreaElement
      ).value.trim();

      if (!codigo || !nombre) {
        Swal.showValidationMessage(
          'El código y el nombre son obligatorios.'
        );
        return;
      }

      return {
        codigo,
        nombre,
        descripcion: descripcion || null
      } as ActualizarMaquina;
    }
  });

  if (resultado.isConfirmed && resultado.value) {
    this.actualizarMaquina(maquina.idMaquina, resultado.value);
  }
} 


// Actualizar los datos de una máquina.
actualizarMaquina(id: number, dto: ActualizarMaquina): void {

  this.maquinaService.actualizar(id, dto).subscribe({

    next: async () => {

      await Swal.fire({
        icon: 'success',
        title: 'Máquina actualizada',
        text: 'Los cambios se guardaron correctamente.',
        confirmButtonText: 'Aceptar'
      });

      this.cargarDatos();
    },

    error: (error) => {

      console.error('Error al actualizar la máquina:', error);

      Swal.fire({
        icon: 'error',
        title: 'No se pudo actualizar',
        text: error.error?.message ||
          'Ocurrió un error al intentar actualizar la máquina.'
      });
    }

  });
} 


// Confirmar la desactivación de una máquina.
async desactivarMaquina(maquina: Maquina): Promise<void> {

  const resultado = await Swal.fire({
    icon: 'warning',
    title: '¿Desactivar máquina?',
    html: `
      ¿Estás seguro de que deseas desactivar
      <strong>${this.escaparHtml(maquina.nombre)}</strong>?
      <br><br>
      La máquina dejará de estar disponible para nuevas operaciones.
    `,
    showCancelButton: true,
    confirmButtonText: 'Sí, desactivar',
    cancelButtonText: 'Cancelar',
    confirmButtonColor: '#dc3545',
    cancelButtonColor: '#6c757d'
  });

  if (resultado.isConfirmed) {
    this.confirmarDesactivacion(maquina.idMaquina);
  }
}

// Enviar la solicitud de desactivación al backend.
confirmarDesactivacion(id: number): void {

  this.maquinaService.desactivar(id).subscribe({

    next: async () => {

      await Swal.fire({
        icon: 'success',
        title: 'Máquina desactivada',
        text: 'La máquina se desactivó correctamente.',
        confirmButtonText: 'Aceptar'
      });

      this.cargarDatos();
    },

    error: (error) => {

      console.error('Error al desactivar la máquina:', error);

      Swal.fire({
        icon: 'error',
        title: 'No se pudo desactivar',
        text: error.error?.message ||
          'Ocurrió un error al intentar desactivar la máquina.'
      });
    }

  });
}



}
