
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, tap } from 'rxjs';
import { ApiConfigService } from '../../../../src/app/core/services/api-config.service';

import {
  LoginRequest,
  LoginResponse,
  RefreshTokenRequest,
  RefreshTokenResponse
} from '../models/login.model';

@Injectable({
  providedIn: 'root'
})
export class AuthService {

 private readonly http = inject(HttpClient);

private readonly apiConfig = inject(ApiConfigService);

private readonly apiUrl = `${this.apiConfig.apiUrl}/Auth`;

  private readonly ACCESS_TOKEN_KEY = 'access_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly EXPIRATION_KEY = 'fecha_expiracion';

  // Iniciar sesión.
  login(datos: LoginRequest): Observable<LoginResponse> {

    return this.http.post<LoginResponse>(
      `${this.apiUrl}/login`,
      datos
    ).pipe(
      tap(respuesta => this.guardarTokens(respuesta))
    );
  }

  // Renovar los tokens.
  refresh(): Observable<RefreshTokenResponse> {

    const refreshToken = this.obtenerRefreshToken();

    const datos: RefreshTokenRequest = {
      refreshToken: refreshToken ?? ''
    };

    return this.http.post<RefreshTokenResponse>(
      `${this.apiUrl}/refresh`,
      datos
    ).pipe(
      tap(respuesta => this.guardarTokens(respuesta))
    );
  }

  // Cerrar sesión.
  logout(): Observable<void> {

    const refreshToken = this.obtenerRefreshToken();

    const datos: RefreshTokenRequest = {
      refreshToken: refreshToken ?? ''
    };

    return this.http.post<void>(
      `${this.apiUrl}/logout`,
      datos
    ).pipe(
      finalize(() => this.limpiarTokens())
    );
  }

  // Guardar los tokens en sessionStorage.
  private guardarTokens(
    respuesta: LoginResponse | RefreshTokenResponse
  ): void {

    sessionStorage.setItem(
      this.ACCESS_TOKEN_KEY,
      respuesta.accessToken
    );

    sessionStorage.setItem(
      this.REFRESH_TOKEN_KEY,
      respuesta.refreshToken
    );

    sessionStorage.setItem(
      this.EXPIRATION_KEY,
      respuesta.fechaExpiracion
    );
  }

  // Obtener Access Token.
  obtenerAccessToken(): string | null {
    return sessionStorage.getItem(this.ACCESS_TOKEN_KEY);
  }

  // Obtener Refresh Token.
  obtenerRefreshToken(): string | null {
    return sessionStorage.getItem(this.REFRESH_TOKEN_KEY);
  }

  // Consultar si existe un Access Token.
  estaAutenticado(): boolean {
    return !!this.obtenerAccessToken();
  }

  // Eliminar los tokens almacenados.
  limpiarTokens(): void {
    sessionStorage.removeItem(this.ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(this.REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(this.EXPIRATION_KEY);
  }
}
