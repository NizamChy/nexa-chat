import { apiClient } from "../api-client";
import { normalizeConversation } from "../normalize";
import type { Conversation } from "@/types/conversation";

export async function createGroup(
  name: string,
  participantIds: string[],
): Promise<Conversation> {
  const response = await apiClient.post(
    "/conversations/group",
    {
      name,
      participantIds,
    },
  );

  return normalizeConversation(
    response.data?.conversation ??
      response.data?.data ??
      response.data,
  );
}

export async function addParticipants(
  conversationId: string,
  userIds: string[],
) {
  const response = await apiClient.post(
    `/conversations/${conversationId}/participants`,
    {
      userIds,
    },
  );

  return response.data;
}

export async function removeParticipant(
  conversationId: string,
  userId: string,
) {
  const response = await apiClient.delete(
    `/conversations/${conversationId}/participants/${userId}`,
  );

  return response.data;
}

export async function promoteAdmin(
  conversationId: string,
  userId: string,
) {
  const response = await apiClient.post(
    `/conversations/${conversationId}/admins`,
    {
      userId,
    },
  );

  return response.data;
}

export async function renameGroup(
  conversationId: string,
  name: string,
) {
  const response = await apiClient.patch(
    `/conversations/${conversationId}`,
    {
      name,
    },
  );

  return response.data;
}