import axios from "axios";

import { clearSession, getToken } from "./storage";

export const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

apiClient.interceptors.request.use((config) => {
  const token = getToken();

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

/*
 * An expired or invalid token: drop the session
 * and send the user back to sign in, instead of
 * leaving every screen stuck on failed requests.
 */
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = String(error?.config?.url ?? "");

    if (
      status === 401 &&
      !url.includes("/auth/login") &&
      typeof window !== "undefined"
    ) {
      clearSession();

      if (window.location.pathname !== "/login") {
        window.location.replace("/login");
      }
    }

    return Promise.reject(error);
  },
);

/**
 * The API's error shape is { error: { message } }.
 */
export function getApiErrorMessage(
  error: unknown,
  fallback: string,
): string {
  const data = (error as { response?: { data?: unknown } })
    ?.response?.data as
    | { error?: { message?: string }; message?: string }
    | undefined;

  return data?.error?.message || data?.message || fallback;
}
