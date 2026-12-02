import { Routes } from '@angular/router';
import { AdminLibros } from './componentes/admin-libros/admin-libros';
import { Layout } from './componentes/layout/layout';
import { LibroForm } from './componentes/libro-form/libro-form';
import { LibroLista } from './componentes/libro-lista/libro-lista';

export const routes: Routes = [
  {
    path: '',
    component: Layout, // todas las hijas se dibujan dentro del Layout (con barra)
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'libros' },
      { path: 'libros', component: LibroLista, title: 'Catálogo · BiblioCampus' },
      {
        // El panel del bibliotecario es un GRUPO de rutas: "admin" no tiene componente
        path: 'admin',
        children: [
          { path: '', component: AdminLibros, title: 'Gestión de libros · BiblioCampus' },
          { path: 'libros/nuevo', component: LibroForm, title: 'Nuevo libro · BiblioCampus' },
          { path: 'libros/:id/editar', component: LibroForm, title: 'Editar libro · BiblioCampus' },
        ],
      },
    ],
  },
  { path: '**', redirectTo: 'libros' }, // el comodín SIEMPRE al final
];