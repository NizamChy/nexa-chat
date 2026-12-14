"use client";

import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { searchUsers } from "@/lib/api/users";

const MIN_LENGTH = 2;

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

/**
 * User search, debounced so typing "rahim" is
 * one request, not five. People in `excludeIds`
 * (usually yourself, or current group members)
 * are left out of the results.
 */
export function useUsers(
  search: string,
  excludeIds: string[] = [],
) {
  const term = useDebouncedValue(search.trim(), 300);
  const enabled = term.length >= MIN_LENGTH;

  const query = useQuery({
    queryKey: ["users", term],
    queryFn: () => searchUsers(term),
    enabled,
    staleTime: 30_000,
  });

  const users = (query.data ?? []).filter(
    (user) => !excludeIds.includes(String(user.id)),
  );

  return {
    users,
    tooShort: search.trim().length < MIN_LENGTH,
    isSearching:
      enabled && query.isFetching
        ? true
        : search.trim() !== term &&
          search.trim().length >= MIN_LENGTH,
    isError: query.isError,
  };
}
