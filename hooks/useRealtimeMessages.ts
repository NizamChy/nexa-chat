"use client";

import { useEffect } from "react";
import { io } from "socket.io-client";
import { useQueryClient } from "@tanstack/react-query";

import { messagesKey } from "./useMessages";
import { CONVERSATIONS_KEY } from "./useConversations";
import { getToken } from "@/lib/storage";
import { normalizeMessage } from "@/lib/normalize";
import type { Message } from "@/types/message";

export function useRealtimeMessages() {
  const queryClient = useQueryClient();

  useEffect(() => {
    const token = getToken();

    if (!token) return;

    const socket = io(
      process.env.NEXT_PUBLIC_SOCKET_URL!,
      {
        auth: {
          token,
        },
        transports: ["websocket"],
      },
    );

    socket.on(
      "message:new",
      (payload: unknown) => {
        const message =
          normalizeMessage(payload);

        if (!message.id) return;

        queryClient.setQueriesData(
          {
            queryKey: ["messages"],
          },
          (old: any) => {
            if (!old?.pages) return old;

            const exists = old.pages.some(
              (page: any) =>
                page.messages?.some(
                  (item: Message) =>
                    item.id === message.id,
                ),
            );

            if (exists) return old;

            const pages = [...old.pages];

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
          },
        );

        queryClient.invalidateQueries({
          queryKey: CONVERSATIONS_KEY,
        });
      },
    );

    socket.on(
      "conversation:updated",
      () => {
        queryClient.invalidateQueries({
          queryKey: CONVERSATIONS_KEY,
        });
      },
    );

    socket.on("connect_error", (error) => {
      console.error(
        "Socket connection error:",
        error.message,
      );
    });

    return () => {
      socket.disconnect();
    };
  }, [queryClient]);
}