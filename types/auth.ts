import type { User } from "./user";

export interface LoginPayload {
  phone: string;
  name: string;
}

export interface LoginResponse {
  token: string;
  user: User;
}