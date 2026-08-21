import type { Conversation } from "@/types/conversation";
import type { Message } from "@/types/message";
import type { User } from "@/types/user";

/* --------------------------------
   User ID
-------------------------------- */

export function getUserId(
  user?: User | null,
): string {
  return user?.id ? String(user.id) : "";
}

/* --------------------------------
   Other participant
-------------------------------- */

export function getOtherParticipant(
  conversation: Conversation,
  currentUserId?: string,
): User | undefined {
  if (conversation.isGroup) {
    return undefined;
  }

  const currentId = currentUserId
    ? String(currentUserId)
    : "";

  /*
   * First preference:
   * explicitly normalized other participant.
   */
  if (
    conversation.otherParticipant &&
    String(conversation.otherParticipant.id) !== currentId
  ) {
    return conversation.otherParticipant;
  }

  /*
   * Normal API shape:
   * participants contains both users.
   */
  const participant = conversation.participants.find(
    (item) =>
      String(item.id) !== currentId,
  );

  if (participant) {
    return participant;
  }

  /*
   * Last fallback:
   * Sometimes the API only gives the sender
   * through lastMessage.
   */
  const lastSender =
    conversation.lastMessage?.sender;

  if (
    lastSender &&
    String(lastSender.id) !== currentId
  ) {
    return {
      id: String(lastSender.id),
      name: lastSender.name,
      phone: lastSender.phone ?? "",
      avatar: null,
    };
  }

  return undefined;
}

/* --------------------------------
   Conversation title
-------------------------------- */

export function getConversationTitle(
  conversation: Conversation,
  currentUserId?: string,
): string {
  /*
   * Group
   */
  if (conversation.isGroup) {
    return (
      conversation.name?.trim() ||
      "Group conversation"
    );
  }

  /*
   * Direct conversation:
   *
   * IMPORTANT:
   * Do NOT use conversation.name first.
   *
   * API can return:
   *
   * name: "Conversation"
   *
   * which is not the person's name.
   */
  const otherUser =
    getOtherParticipant(
      conversation,
      currentUserId,
    );

  if (otherUser?.name?.trim()) {
    return otherUser.name.trim();
  }

  if (otherUser?.phone?.trim()) {
    return otherUser.phone.trim();
  }

  return "Conversation";
}

/* --------------------------------
   Conversation subtitle
-------------------------------- */

export function getConversationSubtitle(
  conversation: Conversation,
): string {
  if (conversation.isGroup) {
    return `${conversation.participants.length} members`;
  }

  return "Direct conversation";
}

/* --------------------------------
   Message date
-------------------------------- */

export function getMessageDate(
  message: Message,
): Date | null {
  if (!message.createdAt) {
    return null;
  }

  const date = new Date(
    message.createdAt,
  );

  if (Number.isNaN(date.getTime())) {
    return null;
  }

  return date;
}

/* --------------------------------
   Message time
-------------------------------- */

export function formatMessageTime(
  message: Message,
): string {
  const date =
    getMessageDate(message);

  if (!date) {
    return "";
  }

  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* --------------------------------
   Own message
-------------------------------- */

export function isOwnMessage(
  message: Message,
  currentUserId?: string,
): boolean {
  if (
    !currentUserId ||
    !message.senderId
  ) {
    return false;
  }

  return (
    String(message.senderId) ===
    String(currentUserId)
  );
}

/* --------------------------------
   Chronological message sorting
-------------------------------- */

export function sortMessagesChronologically(
  messages: Message[],
): Message[] {
  return messages
    .map((message, index) => ({
      message,
      index,
      timestamp: getMessageDate(
        message,
      )?.getTime() ?? null,
    }))
    .sort((a, b) => {
      /*
       * Both dates are valid.
       */
      if (
        a.timestamp !== null &&
        b.timestamp !== null
      ) {
        return (
          a.timestamp -
          b.timestamp
        );
      }

      /*
       * Valid dates before invalid dates.
       */
      if (
        a.timestamp !== null &&
        b.timestamp === null
      ) {
        return -1;
      }

      if (
        a.timestamp === null &&
        b.timestamp !== null
      ) {
        return 1;
      }

      /*
       * Keep original order when
       * both dates are unavailable.
       */
      return a.index - b.index;
    })
    .map((item) => item.message);
}