"use client";

import {
  ArrowLeft,
  MoreHorizontal,
  Users,
} from "lucide-react";

import type { Conversation } from "@/types/conversation";

import {
  getConversationSubtitle,
  getConversationTitle,
  getOtherParticipant,
} from "@/lib/chat-utils";

interface Props {
  conversation: Conversation;
  currentUserId?: string;
  onBack: () => void;
}

export default function ChatHeader({
  conversation,
  currentUserId,
  onBack,
}: Props) {
  const title =
    getConversationTitle(
      conversation,
      currentUserId,
    );

  const subtitle =
    getConversationSubtitle(
      conversation,
    );

  const otherParticipant =
    getOtherParticipant(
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

  return (
    <header className="flex h-[76px] shrink-0 items-center justify-between border-b bg-white px-4 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onBack}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-slate-100 md:hidden"
          aria-label="Back"
        >
          <ArrowLeft
            size={19}
          />
        </button>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-slate-200 text-xs font-bold">
          {conversation.isGroup ? (
            <Users size={19} />
          ) : otherParticipant?.avatar ? (
            <img
              src={
                otherParticipant.avatar
              }
              alt={title}
              className="h-full w-full object-cover"
            />
          ) : (
            initials || "?"
          )}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-900">
            {title}
          </h2>

          <p className="text-xs text-slate-400">
            {subtitle}
          </p>
        </div>
      </div>

      <button
        type="button"
        className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100"
        aria-label="More options"
      >
        <MoreHorizontal
          size={19}
        />
      </button>
    </header>
  );
}