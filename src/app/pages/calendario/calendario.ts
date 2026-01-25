import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Navbar } from '../../components/navbar/navbar';
@Component({
  selector: 'app-calendario',
  imports: [CommonModule, RouterLink, Navbar],
  templateUrl: './calendario.html',
  styleUrl: './calendario.css',
})
export class Calendario {

}
