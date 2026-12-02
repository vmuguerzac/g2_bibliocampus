export interface Libro {
    id:number;
    titulo:string;
    autor:string;
    categoria:string;
    anio:number;
    portadaUrl:string;
    copiasDisponibles:number;
}

export type LibroDatos = Omit<Libro, 'id'>;