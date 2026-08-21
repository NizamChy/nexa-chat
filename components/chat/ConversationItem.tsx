"use client";

import { Users } from "lucide-react";

import type { Conversation } from "@/types/conversation";

import {
  formatMessageTime,
  getConversationTitle,
} from "@/lib/chat-utils";

interface Props {
  conversation: Conversation;
  selected: boolean;
  currentUserId?: string;
  onClick: () => void;
}

export default function ConversationItem({
  conversation,
  selected,
  currentUserId,
  onClick,
}: Props) {
  const title =
    getConversationTitle(
      conversation,
      currentUserId,
    );

  const initials =
    title
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map(
        (part) => part[0],
      )
      .join("")
      .toUpperCase();

  const lastMessage =
    conversation.lastMessage;

  const lastMessageTime =
    lastMessage
      ? formatMessageTime(
          lastMessage,
        )
      : "";

  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
        selected
          ? "bg-slate-100"
          : "hover:bg-slate-50"
      }`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 text-xs font-bold">
        {conversation.isGroup ? (
          <Users size={19} />
        ) : (
          initials || "?"
        )}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold">
            {title}
          </p>

          {lastMessageTime && (
            <span className="shrink-0 text-[10px] text-slate-400">
              {lastMessageTime}
            </span>
          )}
        </div>

        <p className="mt-1 truncate text-xs text-slate-500">
          {lastMessage?.text ||
            (conversation.isGroup
              ? `${conversation.participants.length} members`
              : "No messages yet")}
        </p>
      </div>
    </button>
  );
}