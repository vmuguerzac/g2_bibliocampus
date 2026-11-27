import { computed, inject, Service, signal } from '@angular/core';
import { LibroService } from './libro-service';
import { Prestamo } from '../modelos/prestamo';
import { Observable, tap } from 'rxjs';
import { Libro } from '../modelos/libro';
import { HttpClient } from '@angular/common/http';
import { API_URL } from '../api';

@Service()
export class PrestamoService {
    private libroService = inject(LibroService);
    private http = inject(HttpClient); 

    // el estado solo se manejara por funciones será privado
    private _prestamos = signal<Prestamo[]>([]);

    // los componentes solo van a poder acceder a versiones de lectura
    readonly prestamos = this._prestamos.asReadonly();
    readonly activos = computed(()=> this._prestamos().filter((pres) => pres.estado === 'ACTIVO').length);

    cargarMios():void {
        this.http.get<Prestamo[]>(`${API_URL}/prestamos/mios`).subscribe({
            next: (listaPrestamos) => this._prestamos.set(listaPrestamos),
            error: () => this._prestamos.set([]),
        });
    }
    // Version local de solicitar
    solicitar(libro:Libro):Observable<Prestamo> {
        return this.http.post<Prestamo>(`${API_URL}/prestamos`, {libroId: libro.id})
                .pipe(tap((prestamo)=> this._prestamos.update((listaPrestamos)=> [...listaPrestamos, prestamo])));

    }
}
