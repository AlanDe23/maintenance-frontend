import { Routes } from '@angular/router';
import { ListadoPlantas } from './features/plantas/pages/listado-plantas';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { ListadoMaquinas } from './features/maquinas/pages/listado-maquinas/listado-maquinas';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard'; 
import { ListadoTecnicos } from './features/tecnicos/pages/listado-tecnicos/listado-tecnicos';

export const routes: Routes = [

  // Página inicial.
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full'
  },

  // Inicio de sesión.
  {
    path: 'login',
    component: Login
  },

  // Panel administrativo protegido.
  {
    path: '',
    component: MainLayout,
    canActivate: [authGuard],
    children: [

      // Dashboard.
      {
        path: 'dashboard',
        component: Dashboard
      } , 

      { path: 'plantas',
       component: ListadoPlantas 
    
     }  ,
     {
      path: 'maquinas',
      component: ListadoMaquinas
     },
     {
    path: 'tecnicos',
      component: ListadoTecnicos
       }
     
      // Aquí agregaremos las demás rutas:
      // plantas
      // maquinas
      // tecnicos
      // especialidades
      // tipos-mantenimiento
      // periodos
      // producciones
      // actividades
      // reportes

    ]
  },

  // Rutas desconocidas.
  {
    path: '**',
    redirectTo: 'login'
  }

];