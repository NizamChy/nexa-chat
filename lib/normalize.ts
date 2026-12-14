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
      "",
  );
}

/**
 * A reference that may be a bare id string
 * (e.g. `sender: "64ab..."`) or a populated
 * object (e.g. `sender: { _id, name }`).
 */
function getRefId(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") {
    return String(value);
  }

  return getId(value);
}

function isPlainObject(
  value: unknown,
): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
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
    getRefId(senderValue);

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
      ]) ||
      getRefId(
        item.conversation ?? item.chat,
      ),

    senderId,

    /*
     * The API usually sends `sender` as a bare
     * id string. Only build a user object when
     * it is actually populated.
     */
    sender: isPlainObject(senderValue)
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

  /*
   * Groups without messages come back as
   * `lastMessage: {}`, so treat a message
   * with neither id nor text as missing.
   */
  const parsedLastMessage =
    isPlainObject(lastMessageValue)
      ? normalizeMessage(
          lastMessageValue,
        )
      : null;

  const lastMessage =
    parsedLastMessage &&
    (parsedLastMessage.id ||
      parsedLastMessage.text)
      ? {
          ...parsedLastMessage,
          conversationId:
            parsedLastMessage.conversationId ||
            getId(value),
        }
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

  /*
   * The API returns { messages, hasMore } with
   * no cursor. Its `before` param expects a
   * message id, so the next cursor is the
   * oldest message in this page.
   */
  if (hasMore && !nextCursor && messages.length) {
    const oldest = messages.reduce(
      (current, message) =>
        new Date(message.createdAt).getTime() <
        new Date(current.createdAt).getTime()
          ? message
          : current,
    );

    nextCursor = oldest.id || null;
  }

  if (!nextCursor) {
    hasMore = false;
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