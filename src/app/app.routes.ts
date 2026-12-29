import { Routes } from '@angular/router';
import { ListadoPlantas } from './features/plantas/pages/listado-plantas';
import { Login } from './features/auth/login/login';
import { Dashboard } from './features/dashboard/dashboard/dashboard';
import { ListadoMaquinas } from './features/maquinas/pages/listado-maquinas/listado-maquinas';
import { MainLayout } from './layout/main-layout/main-layout';
import { authGuard } from './core/guards/auth.guard'; 
import { ListadoTecnicos } from './features/tecnicos/pages/listado-tecnicos/listado-tecnicos'; 
import { ListadoPeriodos } from './features/periodos-semanales/pages/listado-periodos/listado-periodos';
import { ListadoEspecialidades } from './features/especialidades/pages/listado-especialidades/listado-especialidades';
import { ListadoTiposMantenimiento } from './features/tipos-mantenimiento/pages/listado-tipos-mantenimiento/listado-tipos-mantenimiento';
import { ListadoProduccionesSemanales } from './features/producciones-semanales/pages/listado-producciones-semanales/listado-producciones-semanales';
import { ListadoActividadesMantenimiento } from './features/actividades-mantenimiento/pages/listado-actividades-mantenimiento/listado-actividades-mantenimiento'; 
import { ReporteSemanal } from './features/reportes/pages/reporte-semanal/reporte-semanal';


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
     ,
      {
     path: 'periodos-semanales',
     component: ListadoPeriodos
     },
     {
  path: 'especialidades',
  component: ListadoEspecialidades
},
{
  path: 'tipos-mantenimiento',
  component: ListadoTiposMantenimiento
},
{
  path: 'producciones-semanales',
  component: ListadoProduccionesSemanales
},
{
  path: 'actividades-mantenimiento',
  component : ListadoActividadesMantenimiento
} 
,{
  path: 'reportes',
  component: ReporteSemanal
}

    ]
  },

  // Rutas desconocidas.
  {
    path: '**',
    redirectTo: 'login'
  }

];