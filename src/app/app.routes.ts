import { Routes } from '@angular/router';
import { Login } from './pages/login/login';
import { SignIn } from './pages/sign-in/sign-in';
import { EmailLogin } from './pages/email-login/email-login';
import { Home } from './pages/home/home';
import { Calendario } from './pages/calendario/calendario';
import { Recomendaciones } from './pages/recomendaciones/recomendaciones';
import { Rutas} from './pages/rutas/rutas';
import { Perfil } from './pages/perfil/perfil';
import { Mapa } from './pages/mapa/mapa';
import { Lugares } from './pages/lugares/lugares';
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' }, // IMPORTANTE: Esto redirige al iniciar
  { path: 'login', component: Login },
  { path: 'sign-in', component: SignIn },
  { path: 'email-login', component: EmailLogin },
  { path: 'home', component: Home },
  { path: 'calendario', component: Calendario },
  { path: 'recomendaciones', component: Recomendaciones },
  { path: 'rutas', component: Rutas },
  { path: 'perfil', component: Perfil },
  { path: 'mapa', component: Mapa },
  { path: 'lugares', component: Lugares }
];
