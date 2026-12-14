"use client";

import { FormEvent, useLayoutEffect, useRef, useState } from "react";
import { Send } from "lucide-react";

import { useSendMessage } from "@/hooks/useMessages";
import { getApiErrorMessage } from "@/lib/api-client";

interface Props {
  conversationId: string;
}

const MAX_LENGTH = 4000;

export default function MessageInput({ conversationId }: Props) {
  const [text, setText] = useState("");
  const [error, setError] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const send = useSendMessage(conversationId);

  /* Grow with the text, up to max-h-32. */
  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }, [text]);

  function handleSubmit(event?: FormEvent) {
    event?.preventDefault();

    const value = text.trim();
    if (!value) return;

    /*
     * Clear straight away — the message already
     * shows as "Sending…". If it fails, put the
     * text back so nothing is lost.
     */
    setText("");
    setError("");

    send.mutate(
      { text: value, tempId: `temp-${Date.now()}-${Math.random()}` },
      {
        onError: (err) => {
          setText((current) => current || value);
          setError(getApiErrorMessage(err, "Message not sent. Try again."));
        },
      },
    );

    textareaRef.current?.focus();
  }

  return (
    <div className="border-t bg-white dark:bg-slate-900 p-3 md:p-4">
      {error && (
        <p
          role="alert"
          className="mx-auto mb-2 max-w-3xl rounded-lg bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-600 dark:text-red-400"
        >
          {error}
        </p>
      )}

      <form
        onSubmit={handleSubmit}
        className="mx-auto flex max-w-3xl items-end gap-2"
      >
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (
              event.key === "Enter" &&
              !event.shiftKey &&
              !event.nativeEvent.isComposing
            ) {
              event.preventDefault();
              handleSubmit();
            }
          }}
          placeholder="Write a message…"
          aria-label="Message"
          rows={1}
          maxLength={MAX_LENGTH}
          className="max-h-32 min-h-11 flex-1 resize-none rounded-xl border bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-sm leading-6 outline-none focus:border-slate-300 dark:focus:border-slate-600 focus:bg-white dark:focus:bg-slate-900"
        />

        <button
          type="submit"
          disabled={!text.trim()}
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 transition hover:bg-slate-800 dark:hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-40"
          aria-label="Send message"
        >
          <Send size={18} />
        </button>
      </form>
    </div>
  );
}
