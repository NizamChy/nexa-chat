import { apiClient } from "../api-client";
import {
  normalizeMessage,
  normalizeMessagePage,
} from "../normalize";
import type { Message } from "@/types/message";

export async function getMessages(
  conversationId: string,
  options?: {
    limit?: number;
    before?: string;
  },
) {
  const response = await apiClient.get(
    `/conversations/${conversationId}/messages`,
    {
      params: {
        limit: options?.limit ?? 30,
        ...(options?.before
          ? { before: options.before }
          : {}),
      },
    },
  );

  return normalizeMessagePage(response.data);
}

export async function sendMessage(
  conversationId: string,
  text: string,
): Promise<Message> {
  const response = await apiClient.post(
    "/messages",
    {
      conversationId,
      text,
    },
  );

  return normalizeMessage(
    response.data?.message ??
      response.data?.data ??
      response.data,
  );
}