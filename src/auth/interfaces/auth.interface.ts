export interface JwtPayload {
  sub: string;
  email: string;
  role: string;
  churchId?: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: {
    id: string;
    email: string;
    fullName: string;
    role: string;
    churchId?: string;
  };
}
