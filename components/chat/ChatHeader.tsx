"use client";

import { ArrowLeft, Info, Users } from "lucide-react";

import type { Conversation } from "@/types/conversation";

import {
  getConversationSubtitle,
  getConversationTitle,
  getInitials,
} from "@/lib/chat-utils";

interface Props {
  conversation: Conversation;
  currentUserId?: string;
  onBack: () => void;
  onOpenInfo: () => void;
}

export default function ChatHeader({
  conversation,
  currentUserId,
  onBack,
  onOpenInfo,
}: Props) {
  const title = getConversationTitle(conversation, currentUserId);
  const subtitle = getConversationSubtitle(conversation, currentUserId);

  return (
    <header className="flex h-[72px] shrink-0 items-center justify-between gap-3 border-b bg-white dark:bg-slate-900 px-3 md:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 md:hidden"
          aria-label="Back to conversations"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
          {conversation.isGroup ? <Users size={19} /> : getInitials(title)}
        </div>

        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>

          <p className="truncate text-xs text-slate-400 dark:text-slate-500">{subtitle}</p>
        </div>
      </div>

      {conversation.isGroup && (
        <button
          type="button"
          onClick={onOpenInfo}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
          aria-label="Group info"
          title="Group info"
        >
          <Info size={19} />
        </button>
      )}
    </header>
  );
}
