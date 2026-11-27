import { Component, computed, inject, signal } from '@angular/core';
import { LibroCard } from '../libro-card/libro-card';
import { Libro } from '../../modelos/libro';
import { LIBROS } from '../../datos/libros';
import { LibroService } from '../../services/libro-service';
import { PrestamoService } from '../../services/prestamo-service';
import { HttpErrorResponse } from '@angular/common/http';

interface Aviso {
  tipo: 'ok' | 'error';
  texto: string
}

@Component({
  imports: [LibroCard],
  selector: 'app-libro-lista',
  styleUrl: './libro-lista.css',
  templateUrl: './libro-lista.html',
})
export class LibroLista {
  // Injectar LibroService
  private libroService = inject(LibroService);
  private prestamoService = inject(PrestamoService);

  protected libros = signal<Libro[]>([]);
  protected borrador = signal(''); // lo que se escribe
  protected terminoBusqueda = signal(''); // lo que buscar al hacer click en buscar
  protected aviso = signal<Aviso|null>(null);
  protected cargando = signal(true);
  protected error = signal(false);

  constructor(){
    this.cargar();
  }
  
  private cargar():void {
    this.cargando.set(true);
    this.libroService.listar(this.terminoBusqueda()).subscribe({
      next: (librosServidor) =>{
        this.libros.set(librosServidor);
        this.cargando.set(false);
      },
      error: () => {
        this.error.set(false);
        this.cargando.set(false);
      }
    });
  }

  protected alEscribir(evento:Event):void {
    this.borrador.set((evento.target as HTMLInputElement).value)
  }

  protected alBuscar():void {
    this.terminoBusqueda.set(this.borrador().trim());
    this.cargar();
  }

  protected alSolicitar(libro:Libro):void {
    this.prestamoService.solicitar(libro).subscribe({
      next: () => {
        this.aviso.set({tipo: 'ok', texto: `Solicitaste «${libro.titulo}».`});
        this.cargar();
      },
      error: (e:HttpErrorResponse) =>
        this.aviso.set({tipo: 'error', 
          texto: e.status === 409?"Ya no quedan copias de este libro": "No se pudo registrar el prestamo"})

    });
  }
}
