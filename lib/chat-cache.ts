import type {
  InfiniteData,
  QueryClient,
} from "@tanstack/react-query";

import type {
  Conversation,
  MessagePage,
} from "@/types/conversation";
import type { Message } from "@/types/message";

export const CONVERSATIONS_KEY = ["conversations"] as const;

export function messagesKey(conversationId: string) {
  return ["messages", conversationId] as const;
}

export type MessagesData = InfiniteData<
  MessagePage,
  string | undefined
>;

function hasMessage(
  data: MessagesData,
  id: string,
): boolean {
  return data.pages.some((page) =>
    page.messages.some(
      (item) => String(item.id) === String(id),
    ),
  );
}

/**
 * Put a message into the newest page of one
 * conversation's cache. Ordering is handled by
 * useMessages(), which sorts by createdAt.
 */
export function addMessageToCache(
  old: MessagesData | undefined,
  message: Message,
): MessagesData | undefined {
  if (!old?.pages.length || hasMessage(old, message.id)) {
    return old;
  }

  const pages = [...old.pages];

  pages[0] = {
    ...pages[0],
    messages: [...pages[0].messages, message],
  };

  return { ...old, pages };
}

/**
 * Swap an optimistic message for the server's
 * copy. If the server copy already arrived some
 * other way, the optimistic one is just dropped.
 */
export function replaceMessageInCache(
  old: MessagesData | undefined,
  tempId: string,
  message: Message | null,
): MessagesData | undefined {
  if (!old) {
    return old;
  }

  const alreadyThere =
    message !== null && hasMessage(old, message.id);

  return {
    ...old,
    pages: old.pages.map((page) => ({
      ...page,
      messages: page.messages.flatMap((item) => {
        if (item.id !== tempId) {
          return [item];
        }

        return message && !alreadyThere ? [message] : [];
      }),
    })),
  };
}

function conversationTime(
  conversation: Conversation,
): number {
  const value =
    conversation.lastMessage?.createdAt ||
    conversation.updatedAt ||
    "";

  const time = new Date(value).getTime();

  return Number.isNaN(time) ? 0 : time;
}

export function sortConversations(
  conversations: Conversation[],
): Conversation[] {
  return [...conversations].sort(
    (a, b) => conversationTime(b) - conversationTime(a),
  );
}

/**
 * Show a new message as the conversation's
 * last message and move it to the top. If the
 * conversation isn't in the list yet (someone
 * just started it), refetch the list instead.
 */
export function bumpConversation(
  queryClient: QueryClient,
  message: Message,
) {
  const list = queryClient.getQueryData<Conversation[]>(
    CONVERSATIONS_KEY,
  );

  const known = list?.some(
    (conversation) =>
      conversation.id === message.conversationId,
  );

  if (!list || !known) {
    queryClient.invalidateQueries({
      queryKey: CONVERSATIONS_KEY,
    });

    return;
  }

  queryClient.setQueryData<Conversation[]>(
    CONVERSATIONS_KEY,
    sortConversations(
      list.map((conversation) =>
        conversation.id === message.conversationId
          ? {
              ...conversation,
              lastMessage: message,
              updatedAt: message.createdAt,
            }
          : conversation,
      ),
    ),
  );
}
