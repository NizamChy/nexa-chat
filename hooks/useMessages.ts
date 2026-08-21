"use client";

import {
  useInfiniteQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getMessages,
  sendMessage,
} from "@/lib/api/messages";

import type { Message } from "@/types/message";

import { sortMessagesChronologically } from "@/lib/chat-utils";

export function messagesKey(
  conversationId: string,
) {
  return [
    "messages",
    conversationId,
  ] as const;
}

function addMessageToCache(
  old: any,
  message: Message,
) {
  if (!old?.pages?.length) {
    return old;
  }

  const alreadyExists =
    old.pages.some(
      (page: any) =>
        page.messages?.some(
          (item: Message) =>
            String(item.id) ===
            String(message.id),
        ),
    );

  if (alreadyExists) {
    return old;
  }

  const pages = [...old.pages];

  /*
   * Page 0 is the newest page.
   *
   * We don't depend on the API's
   * internal ordering here because
   * useMessages() sorts the final list
   * chronologically before rendering.
   */
  pages[0] = {
    ...pages[0],
    messages: [
      ...(pages[0]?.messages ?? []),
      message,
    ],
  };

  return {
    ...old,
    pages,
  };
}

export function useMessages(
  conversationId: string | null,
) {
  const queryClient =
    useQueryClient();

  const query =
    useInfiniteQuery({
      queryKey: conversationId
        ? messagesKey(
            conversationId,
          )
        : ["messages", "none"],

      queryFn: ({
        pageParam,
      }) =>
        getMessages(
          conversationId!,
          {
            limit: 30,
            before: pageParam,
          },
        ),

      initialPageParam:
        undefined as
          | string
          | undefined,

      getNextPageParam:
        (lastPage) =>
          lastPage.hasMore
            ? lastPage.nextCursor ??
              undefined
            : undefined,

      enabled:
        Boolean(conversationId),

      staleTime: 5_000,
    });

  const sendMutation =
    useMutation({
      mutationFn: ({
        text,
      }: {
        text: string;
      }) =>
        sendMessage(
          conversationId!,
          text,
        ),

      onSuccess: (message) => {
        /*
         * Immediately put the sent message
         * into the current conversation.
         *
         * This prevents waiting for a refetch
         * or socket event.
         */
        queryClient.setQueryData(
          messagesKey(
            conversationId!,
          ),
          (old: any) =>
            addMessageToCache(
              old,
              message,
            ),
        );

        /*
         * Still refetch in the background so
         * server state remains authoritative.
         */
        queryClient.invalidateQueries({
          queryKey:
            messagesKey(
              conversationId!,
            ),
        });
      },
    });

  /*
   * IMPORTANT:
   *
   * Do NOT reverse pages.
   *
   * Pagination pages can come from newest
   * to oldest. We flatten everything and
   * sort by createdAt instead.
   */
  const allMessages =
    query.data?.pages.flatMap(
      (page) =>
        page.messages,
    ) ?? [];

  /*
   * Remove duplicate messages.
   */
  const uniqueMessages =
    allMessages.filter(
      (
        message,
        index,
        array,
      ) =>
        array.findIndex(
          (item) =>
            String(item.id) ===
            String(message.id),
        ) === index,
    );

  /*
   * Final display order:
   *
   * OLD
   * ↓
   * NEW
   */
  const messages =
    sortMessagesChronologically(
      uniqueMessages,
    );

  return {
    ...query,

    messages,

    sendMessage:
      sendMutation.mutateAsync,

    isSending:
      sendMutation.isPending,
  };
}