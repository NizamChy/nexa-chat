"use client";

import { useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getCurrentUser,
  login,
} from "@/lib/api/auth";
import {
  clearSession,
  getStoredUser,
  getToken,
  setStoredUser,
  setToken,
} from "@/lib/storage";
import type { LoginPayload } from "@/types/auth";
import type { User } from "@/types/user";

export const AUTH_QUERY_KEY = ["current-user"];

const noopSubscribe = () => () => {};

/**
 * False during server render and hydration,
 * true afterwards — so we only read
 * localStorage once we're in the browser.
 */
function useHydrated(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const hydrated = useHydrated();

  const hasToken = hydrated && Boolean(getToken());

  const query = useQuery({
    queryKey: AUTH_QUERY_KEY,
    queryFn: async () => {
      const user = await getCurrentUser();
      setStoredUser(user);
      return user;
    },
    enabled: hasToken,
    retry: false,
    staleTime: 5 * 60_000,
    /*
     * Show the cached user immediately; /auth/me
     * confirms it in the background.
     */
    initialData: () =>
      hasToken ? getStoredUser<User>() ?? undefined : undefined,
    initialDataUpdatedAt: 0,
  });

  const loginMutation = useMutation({
    mutationFn: (payload: LoginPayload) => login(payload),

    onSuccess: ({ token, user }) => {
      setToken(token);
      setStoredUser(user);
      queryClient.setQueryData(AUTH_QUERY_KEY, user);
    },
  });

  function logout() {
    clearSession();
    queryClient.clear();
    router.replace("/login");
  }

  const user = hasToken ? (query.data as User | undefined) : undefined;

  return {
    user,
    isLoading:
      !hydrated ||
      (hasToken && query.isLoading) ||
      loginMutation.isPending,
    isAuthenticated: Boolean(hasToken && user?.id),
    login: loginMutation.mutateAsync,
    loginError: loginMutation.error,
    logout,
  };
}
