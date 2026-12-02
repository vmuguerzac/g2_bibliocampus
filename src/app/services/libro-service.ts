import { inject, Service } from '@angular/core';
import { Libro, LibroDatos } from '../modelos/libro';
import { delay, Observable, of } from 'rxjs';
import { HttpClient, HttpParams } from '@angular/common/http';
import {API_URL} from '../api';

@Service() // Tambien aparece como @Injectable({ providedIn: 'root' })
export class LibroService {
    private http = inject(HttpClient);

    constructor(){
        console.log("LibroService Creado");
    }

    // listar libros y usar el parametro para filtrarlos
    listar(termino:string = ''):Observable<Libro[]> {
        let params = new HttpParams();
        const temp = termino.toLocaleLowerCase();
        
        if(temp){
            params = params.set('q', temp);
        }

        return this.http.get<Libro[]>(`${API_URL}/libros`, {params});
    }

    obtener(id:number):Observable<Libro>{
        return this.http.get<Libro>(`${API_URL}/libros/${id}`);
    }

    categorias(): Observable<string[]> {
    return this.http.get<string[]>(`${API_URL}/libros/categorias`);
    }

    crear(datos: LibroDatos): Observable<Libro> {
        return this.http.post<Libro>(`${API_URL}/libros`, datos);
    }

    actualizar(id: number, datos: LibroDatos): Observable<Libro> {
        return this.http.put<Libro>(`${API_URL}/libros/${id}`, datos);
    }

    eliminar(id: number): Observable<void> {
        return this.http.delete<void>(`${API_URL}/libros/${id}`);
    }

}
