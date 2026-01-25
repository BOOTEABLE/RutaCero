import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth'; 

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink], 
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class Login {
  // Solo inyectamos tu servicio de Auth normal y el Router
  private authService = inject(AuthService);
  private router = inject(Router);
  private fb = inject(FormBuilder);

  loginForm: FormGroup = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required]
  });

  onSubmit() {
    if (this.loginForm.valid) {
      this.authService.loginUsuario(this.loginForm.value).subscribe({
        next: (res) => {
          // Guardamos el usuario y vamos al Home
          localStorage.setItem('usuarioActual', JSON.stringify(res.usuario));
          this.router.navigate(['/home']);
        },
        error: () => alert('Credenciales incorrectas')
      });
    } else {
      alert('Por favor completa los campos');
    }
  }

  // ¡AQUÍ YA NO EXISTE NINGUNA FUNCIÓN DE GOOGLE!
}