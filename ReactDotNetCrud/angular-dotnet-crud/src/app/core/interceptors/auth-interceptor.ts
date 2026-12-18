import { inject } from '@angular/core';

import {
  HttpInterceptorFn,
  HttpErrorResponse
} from '@angular/common/http';
import { Router } from '@angular/router';
import {
  catchError,
  throwError
} from 'rxjs';
import { AuthService } from '../services/auth';
import { environment } from '../../../environments/environment';
export const authInterceptor: HttpInterceptorFn = (
  request,
  next
) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const apiUrl = environment.apiUrl.replace(/\/+$/, '');
  const isApiRequest =
    !!apiUrl &&
    (
      request.url === apiUrl ||
      request.url.startsWith(`${apiUrl}/`)
    );

  const isLoginRequest =
    request.url === `${apiUrl}/auth/login`;

  const token = authService.getToken();

  if (!isApiRequest || isLoginRequest || !token) {
    return next(request);
  }

  const authenticatedRequest = request.clone({

    setHeaders: {
      Authorization: `Bearer ${token}`
    }

  });

  return next(authenticatedRequest).pipe(

    catchError((error: HttpErrorResponse) => {

      if (error.status === 401) {

        authService.logout();

        void router.navigate(
          ['/login'],
          { replaceUrl: true }
        );
      }

      return throwError(() => error);

    })

  );
};