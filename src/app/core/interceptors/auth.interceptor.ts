
import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (request, next) => {

  const authService = inject(AuthService);

  // No agregamos el token a los endpoints de autenticación.
  if (request.url.includes('/api/Auth/')) {
    return next(request);
  }

  const accessToken = authService.obtenerAccessToken();

  // Si no existe un token, continuamos normalmente.
  if (!accessToken) {
    return next(request);
  }

  // Agregamos el token a la solicitud.
  const requestClonada = request.clone({
    setHeaders: {
      Authorization: `Bearer ${accessToken}`
    }
  });

  return next(requestClonada);
};
