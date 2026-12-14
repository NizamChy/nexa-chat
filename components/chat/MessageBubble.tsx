"use client";

import type { Message } from "@/types/message";

import { formatMessageTime } from "@/lib/chat-utils";

interface Props {
  message: Message;
  isMine: boolean;
  senderName?: string;
  /** First bubble in a run from the same sender. */
  startsGroup: boolean;
  /** Last bubble in a run: shows the time. */
  endsGroup: boolean;
}

export default function MessageBubble({
  message,
  isMine,
  senderName,
  startsGroup,
  endsGroup,
}: Props) {
  const time = formatMessageTime(message);

  return (
    <div
      className={`flex w-full ${isMine ? "justify-end" : "justify-start"} ${
        startsGroup ? "mt-3" : "mt-0.5"
      }`}
    >
      <div
        className={`flex max-w-[82%] flex-col md:max-w-[65%] ${
          isMine ? "items-end" : "items-start"
        }`}
      >
        {senderName && (
          <p className="mb-1 px-1 text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {senderName}
          </p>
        )}

        <div
          className={`whitespace-pre-wrap break-words rounded-2xl px-4 py-2.5 text-sm leading-6 ${
            isMine
              ? "rounded-br-md bg-slate-950 dark:bg-white text-white dark:text-slate-950"
              : "rounded-bl-md bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 shadow-sm"
          } ${message.pending ? "opacity-60" : ""}`}
        >
          {message.text}
        </div>

        {(endsGroup || message.pending) && (
          <p
            className={`mt-1 px-1 text-[10px] text-slate-400 dark:text-slate-500 ${
              isMine ? "text-right" : "text-left"
            }`}
          >
            {message.pending ? "Sending…" : time}
          </p>
        )}
      </div>
    </div>
  );
}
