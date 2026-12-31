import { User } from './user';

export interface LoginRequest {
  identifier: string;
  password: string;
}

export interface RegisterRequest {
  userName: string;
  email: string;
  password: string;
}

export interface LoginResponse {
  userId: number;
  accessToken: string;
  tokenType: string;
  expiresIn: number;
  user: User;
}

export interface Session {
  accessToken: string;
  user: User;
}
