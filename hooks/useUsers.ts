"use client";

import { useQuery } from "@tanstack/react-query";
import { searchUsers } from "@/lib/api/users";

export function useUsers(search: string) {
  return useQuery({
    queryKey: ["users", search],
    queryFn: () => searchUsers(search),
    enabled: search.trim().length >= 2,
    staleTime: 30_000,
  });
}