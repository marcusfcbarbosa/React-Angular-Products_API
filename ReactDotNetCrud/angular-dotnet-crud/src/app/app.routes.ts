import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth-guard';
export const routes: Routes = [
 {
    path: '',
    redirectTo: 'products',
    pathMatch: 'full'
  },
  {
    path: 'login',
    loadComponent: () =>
      import('./features/auth/pages/login/login')
        .then(component => component.Login)
  },

  {
    path: 'products',
    canActivate: [authGuard],
    loadComponent: () =>
      import(
        './features/products/pages/product-dashboard/product-dashboard'
      ).then(component => component.ProductDashboard)
  },

  {
    path: '**',
    redirectTo: 'products'
  }

];