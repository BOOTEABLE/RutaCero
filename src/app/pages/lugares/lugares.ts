import { Component, OnInit, ChangeDetectorRef } from '@angular/core'; // Importa ChangeDetectorRef
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-lugares',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './lugares.html',
  styleUrl: './lugares.css',
})
export class Lugares implements OnInit {
  listaLugares: any[] = [];
  cargando: boolean = true;

  // Inyecta ChangeDetectorRef en el constructor
  constructor(private http: HttpClient, private cdr: ChangeDetectorRef) {}

  ngOnInit() {
    this.obtenerLugares();
  }

  obtenerLugares() {
    this.http.get('http://localhost:3000/api/lugares').subscribe({
      next: (data: any) => {
        this.listaLugares = data;
        this.cargando = false;
        this.cdr.detectChanges(); // <--- ESTO obliga a la pantalla a dibujarse
        console.log('Datos listos para mostrar:', this.listaLugares);
      },
      error: (err) => {
        console.error('Error:', err);
        this.cargando = false;
        this.cdr.detectChanges();
      }
    });
  }
}