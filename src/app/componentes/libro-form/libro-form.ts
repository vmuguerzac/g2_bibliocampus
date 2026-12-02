import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { ErrorApi } from '../../modelos/error-api';
import { LibroDatos } from '../../modelos/libro';
import { LibroService } from '../../services/libro-service';

type Campo = 'titulo' | 'autor' | 'categoria' | 'anio' | 'portadaUrl' | 'copiasDisponibles';

// Un mensaje por campo cuando la regla de Angular no se cumple
const MENSAJES: Record<Campo, string> = {
  titulo: 'El título es obligatorio (máximo 150 caracteres).',
  autor: 'El autor es obligatorio (máximo 120 caracteres).',
  categoria: 'La categoría es obligatoria (máximo 60 caracteres).',
  anio: 'El año debe estar entre 1450 y 2100.',
  portadaUrl: 'La URL admite como máximo 500 caracteres.',
  copiasDisponibles: 'Las copias no pueden ser negativas.',
};

@Component({
  selector: 'app-libro-form',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './libro-form.html',
  styleUrl: './libro-form.css',
})
export class LibroForm {
  private libroService = inject(LibroService);
  private router = inject(Router);
  private ruta = inject(ActivatedRoute);

  protected id: number | null = null; // null = crear; un número = editar ese libro
  protected categorias = signal<string[]>([]);
  protected guardando = signal(false);
  protected errorGeneral = signal<string | null>(null);
  protected erroresApi = signal<Record<string, string>>({}); // los errores por campo de un 400

  // El formulario descrito en TypeScript: cada campo con su valor inicial y sus reglas
  // (las mismas de LibroSolicitud en Java)
  protected form = new FormGroup({
    titulo: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(150)] }),
    autor: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(120)] }),
    categoria: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(60)] }),
    anio: new FormControl(2024, { nonNullable: true, validators: [Validators.required, Validators.min(1450), Validators.max(2100)] }),
    portadaUrl: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    copiasDisponibles: new FormControl(1, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
  });

  constructor() {
    // Las categorías existentes, como sugerencias del campo "Categoría"
    this.libroService.categorias().subscribe({
      next: (categorias) => this.categorias.set(categorias),
      error: () => this.categorias.set([]),
    });

    // ¿La URL trae :id? Entonces es "editar": se pide el libro y se llenan los campos
    const idTexto = this.ruta.snapshot.paramMap.get('id');
    if (idTexto) {
      this.id = Number(idTexto);
      this.libroService.obtener(this.id).subscribe({
        next: (libro) => this.form.patchValue(libro),
        error: () => this.errorGeneral.set('No se encontró el libro.'),
      });
    }
  }

  // El mensaje que se muestra bajo un campo: primero la regla de Angular, después el error de la API
  protected mensaje(campo: Campo): string | null {
    const control = this.form.controls[campo];
    if (control.touched && control.invalid) {
      return MENSAJES[campo];
    }
    return this.erroresApi()[campo] ?? null;
  }

  protected guardar(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched(); // muestra todos los errores; no se envía nada
      return;
    }

    this.guardando.set(true);
    this.errorGeneral.set(null);
    this.erroresApi.set({});

    const datos: LibroDatos = this.form.getRawValue();
    const peticion = this.id === null
      ? this.libroService.crear(datos)                // POST
      : this.libroService.actualizar(this.id, datos); // PUT

    peticion.subscribe({
      next: (libro) => {
        const texto = this.id === null ? `Se creó «${libro.titulo}».` : 'Los cambios se guardaron.';
        // Volvemos a la tabla y le pasamos el aviso en el "state" de la navegación
        this.router.navigate(['/admin'], { state: { aviso: { tipo: 'ok', texto } } });
      },
      error: (e: HttpErrorResponse) => {
        const cuerpo = e.error as ErrorApi | null;
        this.erroresApi.set(cuerpo?.errores ?? {});                      // 400: los errores junto a cada campo
        this.errorGeneral.set(cuerpo?.mensaje ?? 'No se pudo guardar el libro.'); // 409, 404…
        this.guardando.set(false);
      },
    });
  }
}