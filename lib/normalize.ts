import type { User } from "@/types/user";
import type { Message } from "@/types/message";
import type { Conversation } from "@/types/conversation";

function getId(value: unknown): string {
  if (!value || typeof value !== "object") {
    return "";
  }

  const item =
    value as Record<string, unknown>;

  return String(
    item.id ??
      item._id ??
      item.userId ??
      item.conversationId ??
      "",
  );
}

function getString(
  value: unknown,
  keys: string[],
): string {
  if (!value || typeof value !== "object") {
    return "";
  }

  const item =
    value as Record<string, unknown>;

  for (const key of keys) {
    const result = item[key];

    if (
      typeof result === "string" ||
      typeof result === "number"
    ) {
      return String(result);
    }
  }

  return "";
}

function getArray(
  value: unknown,
  keys: string[],
): unknown[] {
  if (Array.isArray(value)) {
    return value;
  }

  if (
    !value ||
    typeof value !== "object"
  ) {
    return [];
  }

  const object =
    value as Record<string, unknown>;

  for (const key of keys) {
    if (Array.isArray(object[key])) {
      return object[key] as unknown[];
    }
  }

  return [];
}

function getObject(
  value: unknown,
  keys: string[],
): unknown | undefined {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return undefined;
  }

  const object =
    value as Record<string, unknown>;

  for (const key of keys) {
    const candidate = object[key];

    if (
      candidate &&
      typeof candidate === "object" &&
      !Array.isArray(candidate)
    ) {
      return candidate;
    }
  }

  return undefined;
}

/* --------------------------------
   Date normalization
-------------------------------- */

function normalizeDate(
  value: unknown,
): string {
  if (
    typeof value !== "string" &&
    typeof value !== "number"
  ) {
    return "";
  }

  if (value === "") {
    return "";
  }

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString();
}

/* --------------------------------
   User
-------------------------------- */

export function normalizeUser(
  value: unknown,
): User {
  return {
    id: getId(value),

    name:
      getString(value, [
        "name",
        "fullName",
        "displayName",
      ]) || "Unknown",

    phone: getString(value, [
      "phone",
      "phoneNumber",
    ]),

    avatar:
      getString(value, [
        "avatar",
        "avatarUrl",
        "profileImage",
      ]) || null,
  };
}

export function normalizeUsers(
  value: unknown,
): User[] {
  return getArray(value, [
    "users",
    "results",
    "data",
  ])
    .map(normalizeUser)
    .filter(
      (user) => user.id,
    );
}

/* --------------------------------
   Message
-------------------------------- */

export function normalizeMessage(
  value: unknown,
): Message {
  const item =
    value && typeof value === "object"
      ? (value as Record<
          string,
          unknown
        >)
      : {};

  const senderValue =
    item.sender ??
    item.user ??
    item.author ??
    item.from;

  const senderId =
    getString(value, [
      "senderId",
      "sender_id",
      "userId",
      "authorId",
      "fromId",
    ]) ||
    getId(senderValue);

  const createdAt = normalizeDate(
    item.createdAt ??
      item.created_at ??
      item.timestamp ??
      item.date ??
      item.sentAt,
  );

  return {
    id: getId(value),

    conversationId:
      getString(value, [
        "conversationId",
        "conversation_id",
        "chatId",
      ]),

    senderId,

    sender: senderValue
      ? normalizeUser(senderValue)
      : undefined,

    text: getString(value, [
      "text",
      "content",
      "message",
      "body",
    ]),

    createdAt,
  };
}

export function normalizeMessages(
  value: unknown,
): Message[] {
  return getArray(value, [
    "messages",
    "results",
    "data",
  ])
    .map(normalizeMessage)
    .filter(
      (message) => message.id,
    );
}

/* --------------------------------
   Conversation
-------------------------------- */

export function normalizeConversation(
  value: unknown,
): Conversation {
  const item =
    value && typeof value === "object"
      ? (value as Record<
          string,
          unknown
        >)
      : {};

  /*
   * Standard participant arrays.
   */
  const participantValues =
    getArray(value, [
      "participants",
      "members",
      "users",
    ]);

  /*
   * Some response shapes provide the
   * other user separately.
   */
  const separateOtherUser =
    getObject(value, [
      "otherParticipant",
      "otherUser",
      "partner",
      "recipient",
      "participant",
    ]);

  /*
   * Normalize all participants.
   */
  const participantMap =
    new Map<string, User>();

  participantValues
    .map(normalizeUser)
    .filter(
      (user) => user.id,
    )
    .forEach((user) => {
      participantMap.set(
        String(user.id),
        user,
      );
    });

  if (separateOtherUser) {
    const other =
      normalizeUser(
        separateOtherUser,
      );

    if (other.id) {
      participantMap.set(
        String(other.id),
        other,
      );
    }
  }

  /*
   * Group detection.
   */
  const group =
    item.isGroup === true ||
    item.type === "group" ||
    item.kind === "group";

  /*
   * Last message.
   */
  const lastMessageValue =
    item.lastMessage ??
    item.latestMessage;

  const lastMessage =
    lastMessageValue
      ? normalizeMessage(
          lastMessageValue,
        )
      : null;

  /*
   * If the API doesn't provide participants
   * but the last message contains a sender,
   * preserve that user as a participant.
   */
  if (
    !group &&
    lastMessage?.sender?.id
  ) {
    participantMap.set(
      String(lastMessage.sender.id),
      lastMessage.sender,
    );
  }

  const participants =
    Array.from(
      participantMap.values(),
    );

  const otherParticipant =
    separateOtherUser
      ? normalizeUser(
          separateOtherUser,
        )
      : lastMessage?.sender
        ? lastMessage.sender
        : undefined;

  return {
    id: getId(value),

    name:
      getString(value, [
        "name",
        "title",
      ]) || null,

    type: group
      ? "group"
      : "direct",

    isGroup: group,

    participants,

    otherParticipant:
      otherParticipant?.id
        ? otherParticipant
        : null,

    admins:
      Array.isArray(item.admins)
        ? item.admins.map(String)
        : [],

    lastMessage,

    updatedAt:
      normalizeDate(
        item.updatedAt ??
          item.updated_at,
      ) || undefined,
  };
}

export function normalizeConversations(
  value: unknown,
): Conversation[] {
  return getArray(value, [
    "conversations",
    "results",
    "data",
  ])
    .map(normalizeConversation)
    .filter(
      (conversation) =>
        conversation.id,
    );
}

/* --------------------------------
   Message page
-------------------------------- */

export function normalizeMessagePage(
  value: unknown,
): {
  messages: Message[];
  nextCursor: string | null;
  hasMore: boolean;
} {
  const messages =
    normalizeMessages(value);

  let nextCursor: string | null =
    null;

  let hasMore = false;

  if (
    value &&
    typeof value === "object"
  ) {
    const object =
      value as Record<
        string,
        unknown
      >;

    nextCursor =
      String(
        object.nextCursor ??
          object.next_cursor ??
          object.cursor ??
          "",
      ) || null;

    hasMore = Boolean(
      object.hasMore ??
        object.has_more ??
        nextCursor,
    );
  }

  return {
    messages,
    nextCursor,
    hasMore,
  };
}

/* --------------------------------
   Token
-------------------------------- */

export function extractToken(
  value: unknown,
): string {
  if (
    !value ||
    typeof value !== "object"
  ) {
    return "";
  }

  const object =
    value as Record<
      string,
      unknown
    >;

  return String(
    object.token ??
      object.accessToken ??
      object.jwt ??
      "",
  );
}