"use client";

import {
  FormEvent,
  useState,
} from "react";
import {
  Paperclip,
  Send,
} from "lucide-react";

import { useMessages } from "@/hooks/useMessages";

interface Props {
  conversationId: string;
}

export default function MessageInput({
  conversationId,
}: Props) {
  const [text, setText] = useState("");

  const {
    sendMessage,
    isSending,
  } = useMessages(conversationId);

  async function handleSubmit(
    event: FormEvent,
  ) {
    event.preventDefault();

    const value = text.trim();

    if (!value || isSending) return;

    try {
      await sendMessage({
        text: value,
      });

      setText("");
    } catch (error) {
      console.error(
        "Failed to send message:",
        error,
      );
    }
  }

  return (
    <div className="border-t bg-white p-3 md:p-4">
      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-3xl items-end gap-2"
      >
        <button
          type="button"
          className="hidden h-11 w-11 shrink-0 items-center justify-center rounded-xl hover:bg-slate-100 sm:flex"
        >
          <Paperclip size={19} />
        </button>

        <textarea
          value={text}
          onChange={(event) =>
            setText(event.target.value)
          }
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey
            ) {
              event.preventDefault();

              if (text.trim()) {
                event.currentTarget.form?.requestSubmit();
              }
            }
          }}
          placeholder="Write a message..."
          rows={1}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border bg-slate-50 px-4 py-3 text-sm outline-none focus:border-slate-300 focus:bg-white"
        />

        <button
          type="submit"
          disabled={
            !text.trim() || isSending
          }
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {isSending ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
          ) : (
            <Send size={18} />
          )}
        </button>
      </form>
    </div>
  );
}