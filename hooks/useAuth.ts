"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import {
  getCurrentUser,
  login,
} from "@/lib/api/auth";
import {
  clearSession,
  getToken,
  setStoredUser,
  setToken,
} from "@/lib/storage";
import type { LoginPayload } from "@/types/auth";
import type { User } from "@/types/user";

export const AUTH_QUERY_KEY = ["current-user"];

export function useAuth() {
  const queryClient = useQueryClient();

  const [ready, setReady] = useState(false);

  const hasToken =
    typeof window !== "undefined"
      ? Boolean(getToken())
      : false;

  useEffect(() => {
    setReady(true);
  }, []);

  const query = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: getCurrentUser,
    enabled: ready && hasToken,
    retry: false,
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) =>
      login(payload),

    onSuccess: ({ token, user }) => {
      setToken(token);
      setStoredUser(user);

      queryClient.setQueryData(
        AUTH_QUERY_KEY,
        user,
      );
    },
  });

  function logout() {
    clearSession();
    queryClient.clear();
    window.location.href = "/login";
  }

  return {
    user: query.data as User | undefined,
    isLoading:
      !ready ||
      query.isLoading ||
      loginMutation.isPending,
    isAuthenticated: Boolean(
      ready && hasToken && query.data,
    ),
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    logout,
  };
}