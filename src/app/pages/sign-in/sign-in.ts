import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router'; // Agregamos Router para redirigir y RouterLink para tu HTML
import { AuthService } from '../../services/auth'; // <--- Importamos el servicio que creamos

@Component({
  selector: 'app-sign-in',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink], // <--- Importante: Aquí mezclamos todo lo necesario
  templateUrl: './sign-in.html', // Mantenemos tus nombres de archivo
  styleUrl: './sign-in.css',     // Mantenemos tus nombres de archivo
})
export class SignIn {
  // Inyectamos las herramientas necesarias
  private authService = inject(AuthService);
  private fb = inject(FormBuilder);
  private router = inject(Router);

  // Definimos la estructura del formulario
  registroForm: FormGroup = this.fb.group({
    nombre: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    // Valores por defecto que pide tu Backend (MongoDB)
    nivel: ['Aventurero Nivel 1'],
    fotos: [0],
    amigos: [0]
  });

  // Función que se ejecuta al dar clic en el botón "Registrarse"
  onSubmit() {
    if (this.registroForm.valid) {
      const datos = this.registroForm.value;
      
      // Llamamos a tu Backend (Express)
      this.authService.registrarUsuario(datos).subscribe({
        next: (respuesta) => {
          console.log('Usuario creado:', respuesta);
          alert('¡Cuenta creada con éxito!');
          this.router.navigate(['/login']); // Te lleva al login después de registrarte
        },
        error: (error) => {
          console.error('Error:', error);
          alert('Error al conectar con el servidor. ¿Está encendido el backend?');
        }
      });
    } else {
      alert('Por favor completa todos los campos correctamente.');
    }
  }
}