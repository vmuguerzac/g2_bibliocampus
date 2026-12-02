import { Component, inject } from '@angular/core';
import { PrestamoService } from '../../services/prestamo-service';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-navbar',
  styleUrl: './navbar.css',
  templateUrl: './navbar.html',
})
export class Navbar {
  protected prestamoService = inject(PrestamoService);
  
  nombre:string = 'Valeria M.';
  rol:string = 'ESTUDIANTE';
}
