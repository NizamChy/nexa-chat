"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getConversations,
  startDirectConversation,
} from "@/lib/api/conversations";
import {
  addParticipants,
  createGroup,
  promoteAdmin,
  removeParticipant,
  renameGroup,
} from "@/lib/api/groups";
import {
  CONVERSATIONS_KEY,
  sortConversations,
} from "@/lib/chat-cache";
import { normalizeConversation } from "@/lib/normalize";
import { getStoredUser } from "@/lib/storage";
import type { Conversation } from "@/types/conversation";
import type { User } from "@/types/user";

export { CONVERSATIONS_KEY };

export function useConversations() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: async () =>
      sortConversations(await getConversations()),
  });

  const refresh = () =>
    queryClient.invalidateQueries({
      queryKey: CONVERSATIONS_KEY,
    });

  const directMutation = useMutation({
    mutationFn: startDirectConversation,
    onSuccess: refresh,
  });

  const groupMutation = useMutation({
    mutationFn: ({
      name,
      participantIds,
    }: {
      name: string;
      participantIds: string[];
    }) => createGroup(name, participantIds),
    onSuccess: refresh,
  });

  return {
    ...query,
    conversations: query.data ?? [],
    startConversation: directMutation.mutateAsync,
    createGroup: groupMutation.mutateAsync,
    isCreating:
      directMutation.isPending || groupMutation.isPending,
  };
}

/**
 * Admin actions for one group. Each endpoint
 * returns the updated group, so we write it
 * straight into the list (instant UI), then
 * refetch in the background without waiting.
 */
export function useGroupActions(conversationId: string) {
  const queryClient = useQueryClient();

  function applyGroup(response: unknown) {
    const updated = normalizeConversation(response);

    if (updated.id === conversationId && updated.participants.length) {
      queryClient.setQueryData<Conversation[]>(CONVERSATIONS_KEY, (list) =>
        list?.map((conversation) =>
          conversation.id === conversationId
            ? {
                ...updated,
                lastMessage: conversation.lastMessage,
                updatedAt: conversation.updatedAt,
              }
            : conversation,
        ),
      );
    }

    void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
  }

  const rename = useMutation({
    mutationFn: (name: string) =>
      renameGroup(conversationId, name),
    onSuccess: applyGroup,
  });

  const add = useMutation({
    mutationFn: (userIds: string[]) =>
      addParticipants(conversationId, userIds),
    onSuccess: applyGroup,
  });

  const remove = useMutation({
    mutationFn: (userId: string) =>
      removeParticipant(conversationId, userId),
    onSuccess: (response, userId) => {
      const me = getStoredUser<User>();

      if (me?.id && String(me.id) === String(userId)) {
        // We left: drop the group from our list.
        queryClient.setQueryData<Conversation[]>(CONVERSATIONS_KEY, (list) =>
          list?.filter((conversation) => conversation.id !== conversationId),
        );
        void queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
        return;
      }

      applyGroup(response);
    },
  });

  const promote = useMutation({
    mutationFn: (userId: string) =>
      promoteAdmin(conversationId, userId),
    onSuccess: applyGroup,
  });

  return { rename, add, remove, promote };
}

export function isGroupAdmin(
  conversation: Conversation,
  userId?: string,
): boolean {
  return Boolean(
    userId && conversation.admins?.includes(String(userId)),
  );
}
