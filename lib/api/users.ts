import { apiClient } from "../api-client";
import { normalizeUsers } from "../normalize";
import type { User } from "@/types/user";

export async function searchUsers(
  query: string,
): Promise<User[]> {
  if (!query.trim()) return [];

  const response = await apiClient.get(
    "/users/search",
    {
      params: {
        q: query.trim(),
      },
    },
  );

  return normalizeUsers(response.data);
}