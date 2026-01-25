import { Component } from '@angular/core';
import { RouterLink } from '@angular/router'; // <--- IMPORTANTE
import { Navbar } from '../../components/navbar/navbar';
@Component({
  selector: 'app-perfil',
  imports: [RouterLink, Navbar],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css',
})
export class Perfil {

}
