"use client";

import type { Message } from "@/types/message";

import { formatMessageTime } from "@/lib/chat-utils";

interface Props {
  message: Message;
  isMine: boolean;
  showSender?: boolean;
  senderName?: string;
}

export default function MessageBubble({
  message,
  isMine,
  showSender = false,
  senderName,
}: Props) {
  const time = formatMessageTime(message);

  return (
    <div className={`flex w-full ${isMine ? "justify-end" : "justify-start"}`}>
      <div
        className={`flex max-w-[82%] flex-col md:max-w-[65%] ${
          isMine ? "items-end" : "items-start"
        }`}
      >
        {/* {!isMine &&
          showSender &&
          senderName && (
            <p className="mb-1 px-1 text-[11px] font-medium text-slate-500">
              {senderName}
            </p>
          )} */}
        {showSender && senderName && (
          <p className="mb-1 px-1 text-[11px] font-medium text-slate-500">
            {senderName}
          </p>
        )}

        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-6 ${
            isMine
              ? "rounded-br-md bg-slate-950 text-white"
              : "rounded-bl-md bg-white text-slate-800 shadow-sm"
          }`}
        >
          {message.text}
        </div>

        {time && (
          <p
            className={`mt-1 px-1 text-[10px] text-slate-400 ${
              isMine ? "text-right" : "text-left"
            }`}
          >
            {time}
          </p>
        )}
      </div>
    </div>
  );
}
