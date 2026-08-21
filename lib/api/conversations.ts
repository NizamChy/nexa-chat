import { apiClient } from "../api-client";
import {
  normalizeConversation,
  normalizeConversations,
} from "../normalize";
import type { Conversation } from "@/types/conversation";

export async function getConversations(): Promise<
  Conversation[]
> {
  const response = await apiClient.get(
    "/conversations",
  );

  return normalizeConversations(response.data);
}

export async function startDirectConversation(
  userId: string,
): Promise<Conversation> {
  const response = await apiClient.post(
    "/conversations",
    {
      userId,
    },
  );

  return normalizeConversation(
    response.data?.conversation ??
      response.data?.data ??
      response.data,
  );
}