"use client";

import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

import {
  addMessageToCache,
  bumpConversation,
  CONVERSATIONS_KEY,
  messagesKey,
  type MessagesData,
} from "@/lib/chat-cache";
import { getToken } from "@/lib/storage";
import { normalizeMessage } from "@/lib/normalize";

export type SocketStatus =
  | "connecting"
  | "connected"
  | "reconnecting";

/**
 * One socket for the whole chat screen.
 *
 * - message:new → added to *that* conversation's
 *   cache only, and the conversation moves to the
 *   top of the list.
 * - conversation:updated → the list is refetched
 *   (group created, renamed, members changed).
 * - after a reconnect, everything is refetched so
 *   messages sent while offline show up.
 */
export function useRealtimeMessages(): SocketStatus {
  const queryClient = useQueryClient();

  const [status, setStatus] =
    useState<SocketStatus>("connecting");

  useEffect(() => {
    const token = getToken();
    const url = process.env.NEXT_PUBLIC_SOCKET_URL;

    if (!token || !url) return;

    const socket = io(url, {
      auth: { token },
      transports: ["websocket"],
    });

    socket.on("connect", () => setStatus("connected"));

    socket.on("disconnect", () => setStatus("reconnecting"));

    socket.on("connect_error", (error) => {
      setStatus("reconnecting");
      console.error("Socket connection error:", error.message);
    });

    socket.io.on("reconnect", () => {
      queryClient.invalidateQueries({ queryKey: ["messages"] });
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    });

    socket.on("message:new", (payload: unknown) => {
      const message = normalizeMessage(payload);

      if (!message.id || !message.conversationId) return;

      queryClient.setQueryData<MessagesData>(
        messagesKey(message.conversationId),
        (old) => addMessageToCache(old, message),
      );

      bumpConversation(queryClient, message);
    });

    socket.on("conversation:updated", () => {
      queryClient.invalidateQueries({ queryKey: CONVERSATIONS_KEY });
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);

  return status;
}
