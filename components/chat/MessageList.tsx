"use client";

import { Fragment, useLayoutEffect, useRef, useState } from "react";
import { ArrowDown, Loader2 } from "lucide-react";

import MessageBubble from "./MessageBubble";

import { useMessages } from "@/hooks/useMessages";
import {
  formatDayLabel,
  getMessageDate,
  isOwnMessage,
  isSameDay,
} from "@/lib/chat-utils";
import type { Conversation } from "@/types/conversation";
import type { Message } from "@/types/message";

interface Props {
  conversation: Conversation;
  currentUserId: string;
}

const NEAR_BOTTOM = 150;
const LOAD_OLDER_AT = 120;

/**
 * Mounted once per conversation (the parent keys
 * it by id), so every ref starts fresh.
 *
 * Scroll rules:
 * - first load → jump to the newest message
 * - older page loaded at the top → keep the
 *   message you were reading in place
 * - new message at the bottom → follow it if you
 *   were near the bottom or sent it yourself;
 *   otherwise show the "jump to latest" button
 */
export default function MessageList({ conversation, currentUserId }: Props) {
  const {
    messages,
    isLoading,
    isError,
    refetch,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useMessages(conversation.id);

  const containerRef = useRef<HTMLDivElement>(null);

  const didInitialScroll = useRef(false);
  const nearBottom = useRef(true);
  const heightBeforeOlder = useRef<number | null>(null);
  const lastMessageId = useRef<string | null>(null);

  const [showJump, setShowJump] = useState(false);

  const newest = messages[messages.length - 1];

  useLayoutEffect(() => {
    const container = containerRef.current;

    if (!container || !messages.length) return;

    if (!didInitialScroll.current) {
      didInitialScroll.current = true;
      container.scrollTop = container.scrollHeight;
    } else if (heightBeforeOlder.current !== null) {
      container.scrollTop +=
        container.scrollHeight - heightBeforeOlder.current;
      heightBeforeOlder.current = null;
    } else if (newest && newest.id !== lastMessageId.current) {
      const mine = isOwnMessage(newest, currentUserId);

      if (mine || nearBottom.current) {
        container.scrollTo({
          top: container.scrollHeight,
          behavior: "smooth",
        });
      }
    }

    lastMessageId.current = newest?.id ?? null;
  }, [messages.length, newest, currentUserId]);

  function loadOlder() {
    const container = containerRef.current;

    if (!container || !hasNextPage || isFetchingNextPage) return;

    heightBeforeOlder.current = container.scrollHeight;
    fetchNextPage();
  }

  function handleScroll() {
    const container = containerRef.current;

    if (!container) return;

    const distance =
      container.scrollHeight - container.scrollTop - container.clientHeight;

    nearBottom.current = distance < NEAR_BOTTOM;
    setShowJump(distance > NEAR_BOTTOM * 1.5);

    if (container.scrollTop < LOAD_OLDER_AT) {
      loadOlder();
    }
  }

  function scrollToBottom() {
    containerRef.current?.scrollTo({
      top: containerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }

  function senderNameFor(message: Message): string {
    if (message.sender?.name) return message.sender.name;

    const member = conversation.participants.find(
      (participant) => participant.id === message.senderId,
    );

    return member?.name || member?.phone || "Former member";
  }

  return (
    <div className="relative min-h-0 flex-1">
      <div
        ref={containerRef}
        onScroll={handleScroll}
        className="h-full overflow-y-auto bg-slate-50 dark:bg-slate-950 px-4 py-4 md:px-8"
        aria-live="polite"
      >
        <div className="mx-auto flex max-w-3xl flex-col">
          {hasNextPage && !isLoading && (
            <div className="flex justify-center py-2">
              {isFetchingNextPage ? (
                <Loader2 size={17} className="animate-spin text-slate-400 dark:text-slate-500" />
              ) : (
                <button
                  type="button"
                  onClick={loadOlder}
                  className="rounded-full bg-white dark:bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-500 dark:text-slate-400 shadow-sm hover:text-slate-900 dark:hover:text-slate-100"
                >
                  Load older messages
                </button>
              )}
            </div>
          )}

          {isLoading ? (
            <MessageSkeleton />
          ) : isError ? (
            <div className="flex min-h-[50vh] flex-col items-center justify-center text-center">
              <p className="text-sm font-medium">Couldn&apos;t load messages</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 rounded-lg border bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                Try again
              </button>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex min-h-[50vh] items-center justify-center">
              <div className="text-center">
                <p className="text-sm font-medium">No messages yet</p>
                <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                  Say hello to start the conversation.
                </p>
              </div>
            </div>
          ) : (
            messages.map((message, index) => {
              const previous = messages[index - 1];
              const date = getMessageDate(message);
              const previousDate = previous ? getMessageDate(previous) : null;

              const newDay =
                Boolean(date) &&
                (!previousDate || !isSameDay(previousDate, date!));

              const mine = isOwnMessage(message, currentUserId);

              const next = messages[index + 1];
              const nextDate = next ? getMessageDate(next) : null;
              const endsGroup =
                !next ||
                next.senderId !== message.senderId ||
                !date ||
                !nextDate ||
                !isSameDay(date, nextDate);

              const startsGroup =
                newDay || previous?.senderId !== message.senderId;

              /*
               * Names only matter in groups, and
               * only on other people's messages.
               */
              const senderName =
                conversation.isGroup && !mine && startsGroup
                  ? senderNameFor(message)
                  : undefined;

              return (
                <Fragment key={message.id}>
                  {newDay && date && (
                    <div className="my-4 text-center">
                      <span className="rounded-full bg-white dark:bg-slate-900 px-3 py-1 text-[11px] font-medium text-slate-400 dark:text-slate-500 shadow-sm">
                        {formatDayLabel(date)}
                      </span>
                    </div>
                  )}

                  <MessageBubble
                    message={message}
                    isMine={mine}
                    senderName={senderName}
                    startsGroup={startsGroup}
                    endsGroup={endsGroup}
                  />
                </Fragment>
              );
            })
          )}
        </div>
      </div>

      {showJump && (
        <button
          type="button"
          onClick={scrollToBottom}
          className="absolute bottom-4 right-4 flex h-10 w-10 items-center justify-center rounded-full bg-slate-950 dark:bg-white text-white dark:text-slate-950 shadow-lg transition hover:bg-slate-800 dark:hover:bg-slate-200"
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
    <div className="space-y-4 py-2">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className={`flex ${index % 2 === 0 ? "justify-start" : "justify-end"}`}
        >
          <div className="h-12 w-40 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-700" />
        </div>
      ))}
    </div>
  );
}
