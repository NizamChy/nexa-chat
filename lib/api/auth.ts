import { apiClient } from "../api-client";
import {
  extractToken,
  normalizeUser,
} from "../normalize";
import type { LoginPayload } from "@/types/auth";
import type { User } from "@/types/user";

export async function login(
  payload: LoginPayload,
): Promise<{
  token: string;
  user: User;
}> {
  const response = await apiClient.post(
    "/auth/login",
    payload,
  );

  const token = extractToken(response.data);

  const data =
    response.data?.user ??
    response.data?.data?.user ??
    response.data?.data ??
    response.data;

  return {
    token,
    user: normalizeUser(data),
  };
}

export async function getCurrentUser(): Promise<User> {
  const response = await apiClient.get(
    "/auth/me",
  );

  return normalizeUser(
    response.data?.user ??
      response.data?.data ??
      response.data,
  );
}