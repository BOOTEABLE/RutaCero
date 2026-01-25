import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  
  private apiUrl = 'http://localhost:3000/api/usuarios';
  private apiUrlLogin = 'http://localhost:3000/api/login';
  private apiUrlGoogle = 'http://localhost:3000/api/google-login';

  constructor() { }

  registrarUsuario(datos: any): Observable<any> {
    return this.http.post(this.apiUrl, datos);
  }

  loginUsuario(datos: any): Observable<any> {
    return this.http.post(this.apiUrlLogin, datos);
  }

  // CAMBIO CLAVE: Ponemos "datos: any" para que acepte lo que le mandes
  loginConGoogle(datos: any): Observable<any> {
    return this.http.post(this.apiUrlGoogle, datos);
  }
}