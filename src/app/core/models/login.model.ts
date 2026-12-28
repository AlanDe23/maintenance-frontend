// Datos que enviamos al backend para iniciar sesión.
export interface LoginRequest {
  nombreUsuario: string;
  password: string;
}

// Respuesta que recibimos del backend al iniciar sesión.
export interface LoginResponse {
  accessToken: string;
  fechaExpiracion: string;
  refreshToken: string;
}

// Datos que enviamos al backend para renovar o cerrar sesión.
export interface RefreshTokenRequest {
  refreshToken: string;
}

// Respuesta que recibimos al renovar los tokens.
export interface RefreshTokenResponse {
  accessToken: string;
  fechaExpiracion: string;
  refreshToken: string;
}
