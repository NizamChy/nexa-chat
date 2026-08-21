"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { ArrowDown, Loader2 } from "lucide-react";

import MessageBubble from "./MessageBubble";

import { useMessages } from "@/hooks/useMessages";
import { useAuth } from "@/hooks/useAuth";

import type { Conversation } from "@/types/conversation";

import { getOtherParticipant, isOwnMessage } from "@/lib/chat-utils";

interface Props {
  conversationId: string;
  conversation?: Conversation | null;
}

export default function MessageList({ conversationId, conversation }: Props) {
  const { user } = useAuth();

  const {
    messages,
    isLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useMessages(conversationId);

  const containerRef = useRef<HTMLDivElement>(null);

  const bottomRef = useRef<HTMLDivElement>(null);

  const previousHeight = useRef<number | null>(null);

  const initialLoad = useRef(true);

  const previousMessageCount = useRef(messages.length);

  const [showJumpButton, setShowJumpButton] = useState(false);

  /*
   * Find sender name.
   */
  function getSenderName(senderId: string): string {
    if (!senderId) {
      return "";
    }

    /*
     * Current user.
     */
    if (user?.id && String(user.id) === String(senderId)) {
      return user.name || "You";
    }

    /*
     * Direct conversation other user.
     */
    const otherParticipant = conversation
      ? getOtherParticipant(conversation, user?.id)
      : undefined;

    if (otherParticipant && String(otherParticipant.id) === String(senderId)) {
      return otherParticipant.name || otherParticipant.phone || "";
    }

    /*
     * Search all conversation participants.
     */
    const participant = conversation?.participants.find(
      (item) => String(item.id) === String(senderId),
    );

    return participant?.name || participant?.phone || "";
  }

  /*
   * Reset when switching conversation.
   */
  useEffect(() => {
    initialLoad.current = true;

    previousMessageCount.current = 0;

    setShowJumpButton(false);

    const container = containerRef.current;

    if (container) {
      container.scrollTop = container.scrollHeight;
    }
  }, [conversationId]);

  /*
   * Initial scroll and preserve scroll
   * position while loading older messages.
   */
  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container || !messages.length) {
      return;
    }

    /*
     * Initial load:
     * latest message at bottom.
     */
    if (initialLoad.current) {
      container.scrollTop = container.scrollHeight;

      initialLoad.current = false;

      previousMessageCount.current = messages.length;

      return;
    }

    /*
     * Older messages loaded:
     * preserve current viewport.
     */
    if (previousHeight.current !== null) {
      const newHeight = container.scrollHeight;

      container.scrollTop += newHeight - previousHeight.current;

      previousHeight.current = null;
    }
  }, [messages.length]);

  /*
   * New message handling.
   *
   * If already near bottom:
   * scroll down.
   *
   * If user is reading old messages:
   * don't force scroll.
   */
  useEffect(() => {
    if (messages.length <= previousMessageCount.current) {
      previousMessageCount.current = messages.length;

      return;
    }

    const container = containerRef.current;

    if (!container) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    if (distanceFromBottom < 150) {
      bottomRef.current?.scrollIntoView({
        behavior: "smooth",
      });

      setShowJumpButton(false);
    } else {
      setShowJumpButton(true);
    }

    previousMessageCount.current = messages.length;
  }, [messages.length]);

  function handleScroll() {
    const container = containerRef.current;

    if (!container) {
      return;
    }

    const distanceFromBottom =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    setShowJumpButton(distanceFromBottom > 180);

    /*
     * Load older messages at top.
     */
    if (container.scrollTop < 100 && hasNextPage && !isFetchingNextPage) {
      previousHeight.current = container.scrollHeight;

      fetchNextPage();
    }
  }

  function scrollToBottom() {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });

    setShowJumpButton(false);
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto bg-slate-50 px-4 py-6 md:px-8"
      >
        <div className="mx-auto flex max-w-3xl flex-col gap-3">
          {isFetchingNextPage && (
            <div className="flex justify-center py-2">
              <Loader2 size={17} className="animate-spin text-slate-400" />
            </div>
          )}

          {isLoading ? (
            <MessageSkeleton />
          ) : messages.length === 0 ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium">No messages yet</p>

                <p className="mt-2 text-xs text-slate-400">
                  Send the first message.
                </p>
              </div>
            </div>
          ) : (
            <>
              <div className="mb-4 text-center">
                <span className="rounded-full bg-white px-3 py-1 text-[11px] font-medium text-slate-400 shadow-sm">
                  Today
                </span>
              </div>

              {messages.map((message, index) => {
                const mine = isOwnMessage(message, user?.id);

                const previous = messages[index - 1];

                const showSender =
                  index === 0 || previous?.senderId !== message.senderId;

                // const showSender =
                //   !mine &&
                //   (
                //     index === 0 ||
                //     previous?.senderId !==
                //       message.senderId
                //   );

                /*
                 * Prefer sender returned
                 * directly by API.
                 */
                const senderName =
                  message.sender?.name || getSenderName(message.senderId);

                return (
                  <MessageBubble
                    key={message.id}
                    message={message}
                    isMine={mine}
                    showSender={showSender}
                    senderName={senderName}
                  />
                );
              })}
            </>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {showJumpButton && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 text-white shadow-lg transition hover:bg-slate-800"
          aria-label="Jump to latest message"
        >
          <ArrowDown size={18} />
        </button>
      )}
    </div>
  );
}

function MessageSkeleton() {
  return (
    <div className="space-y-4">
      {Array.from({
        length: 6,
      }).map((_, index) => (
        <div
          key={index}
          className={`flex ${
            index % 2 === 0 ? "justify-start" : "justify-end"
          }`}
        >
          <div className="h-12 w-32 animate-pulse rounded-2xl bg-slate-200" />
        </div>
      ))}
    </div>
  );
}
