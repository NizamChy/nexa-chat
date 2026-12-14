"use client";

import { useMemo } from "react";
import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMessages,
  sendMessage,
} from "@/lib/api/messages";
import {
  addMessageToCache,
  bumpConversation,
  messagesKey,
  replaceMessageInCache,
  type MessagesData,
} from "@/lib/chat-cache";
import { sortMessagesChronologically } from "@/lib/chat-utils";
import { getStoredUser } from "@/lib/storage";
import type { Message } from "@/types/message";
import type { User } from "@/types/user";

export { messagesKey };

const PAGE_SIZE = 30;

export function useMessages(
  conversationId: string | null,
) {
  const query = useInfiniteQuery({
    queryKey: conversationId
      ? messagesKey(conversationId)
      : ["messages", "none"],

    queryFn: ({ pageParam }) =>
      getMessages(conversationId!, {
        limit: PAGE_SIZE,
        before: pageParam,
      }),

    initialPageParam: undefined as string | undefined,

    getNextPageParam: (lastPage) =>
      lastPage.hasMore
        ? lastPage.nextCursor ?? undefined
        : undefined,

    enabled: Boolean(conversationId),

    /*
     * New messages arrive over the socket, so
     * there's no need to refetch every page
     * whenever the window regains focus. The
     * socket hook refetches after a reconnect.
     */
    staleTime: Infinity,
  });

  const pages = query.data?.pages;

  /*
   * Pages go newest → oldest. Flatten, drop
   * duplicates, then sort oldest → newest for
   * display.
   */
  const messages = useMemo(() => {
    const seen = new Set<string>();
    const unique: Message[] = [];

    for (const page of pages ?? []) {
      for (const message of page.messages) {
        if (!seen.has(message.id)) {
          seen.add(message.id);
          unique.push(message);
        }
      }
    }

    return sortMessagesChronologically(unique);
  }, [pages]);

  return {
    ...query,
    messages,
  };
}

/**
 * Sends with an optimistic bubble: the message
 * shows straight away as "sending", is swapped
 * for the server copy on success, and is removed
 * again if the request fails (the caller puts
 * the text back in the input).
 */
export function useSendMessage(conversationId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ text }: { text: string; tempId: string }) =>
      sendMessage(conversationId, text),

    onMutate: ({ text, tempId }) => {
      /*
       * No cancelQueries() here: cancelling the
       * first history fetch would leave the chat
       * empty. If history hasn't loaded yet, the
       * optimistic add is simply skipped and the
       * message shows once the fetch lands.
       */
      const key = messagesKey(conversationId);

      const me = getStoredUser<User>();

      const optimistic: Message = {
        id: tempId,
        conversationId,
        senderId: me?.id ?? "",
        text,
        createdAt: new Date().toISOString(),
        pending: true,
      };

      queryClient.setQueryData<MessagesData>(key, (old) =>
        addMessageToCache(old, optimistic),
      );
    },

    onSuccess: (message, { tempId }) => {
      const saved: Message = {
        ...message,
        conversationId:
          message.conversationId || conversationId,
      };

      queryClient.setQueryData<MessagesData>(
        messagesKey(conversationId),
        /*
         * Swap the optimistic copy; if history
         * loaded after we sent (so there was no
         * optimistic copy), add the message now.
         */
        (old) =>
          addMessageToCache(
            replaceMessageInCache(old, tempId, saved),
            saved,
          ),
      );

      bumpConversation(queryClient, saved);

      const data = queryClient.getQueryData<MessagesData>(
        messagesKey(conversationId),
      );

      if (!data) {
        queryClient.invalidateQueries({
          queryKey: messagesKey(conversationId),
        });
      }
    },

    onError: (_error, { tempId }) => {
      queryClient.setQueryData<MessagesData>(
        messagesKey(conversationId),
        (old) => replaceMessageInCache(old, tempId, null),
      );
    },
  });
}
