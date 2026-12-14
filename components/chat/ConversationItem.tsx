"use client";

import { Users } from "lucide-react";

import type { Conversation } from "@/types/conversation";

import {
  formatConversationTime,
  getConversationTitle,
  getInitials,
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
  const title = getConversationTitle(conversation, currentUserId);
  const lastMessage = conversation.lastMessage;
  const time = lastMessage ? formatConversationTime(lastMessage) : "";

  const mine =
    Boolean(currentUserId) && lastMessage?.senderId === currentUserId;

  const preview = lastMessage?.text
    ? `${mine ? "You: " : ""}${lastMessage.text}`
    : conversation.isGroup
      ? `${conversation.participants.length} members`
      : "No messages yet";

  return (
    <button
      type="button"
      onClick={onClick}
      aria-current={selected ? "true" : undefined}
      className={`flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
        selected ? "bg-slate-100 dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
      }`}
    >
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
        {conversation.isGroup ? <Users size={19} /> : getInitials(title)}
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <p className="truncate text-sm font-semibold">{title}</p>

          {time && (
            <span className="shrink-0 text-[11px] text-slate-400 dark:text-slate-500">{time}</span>
          )}
        </div>

        <p className="mt-1 truncate text-xs text-slate-500 dark:text-slate-400">{preview}</p>
      </div>
    </button>
  );
}
