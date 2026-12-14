"use client";

import { Plus, Search, Users } from "lucide-react";
import { useMemo, useState } from "react";

import ConversationItem from "./ConversationItem";
import NewConversation from "./NewConversation";
import CreateGroupDialog from "./CreateGroupDialog";

import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { getConversationTitle } from "@/lib/chat-utils";

interface Props {
  selectedConversation: string | null;
  onSelectConversation: (id: string) => void;
}

export default function ConversationList({
  selectedConversation,
  onSelectConversation,
}: Props) {
  const { user } = useAuth();
  const { conversations, isLoading, isError, refetch } = useConversations();

  const [search, setSearch] = useState("");
  const [dialog, setDialog] = useState<"direct" | "group" | null>(null);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return conversations;

    return conversations.filter((conversation) => {
      const haystack = [
        getConversationTitle(conversation, user?.id),
        ...conversation.participants.map(
          (participant) => `${participant.name} ${participant.phone}`,
        ),
      ]
        .join(" ")
        .toLowerCase();

      return haystack.includes(value);
    });
  }, [conversations, search, user?.id]);

  return (
    <>
      <div className="flex h-full flex-col">
        <header className="border-b p-5">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-xl font-bold">Chats</h1>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setDialog("group")}
                className="flex h-10 w-10 items-center justify-center rounded-xl border text-slate-700 dark:text-slate-200 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                aria-label="Create group"
                title="Create group"
              >
                <Users size={18} />
              </button>

              <button
                type="button"
                onClick={() => setDialog("direct")}
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950 transition hover:bg-slate-800 dark:hover:bg-slate-200"
                aria-label="New conversation"
                title="New conversation"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
            />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search conversations"
              aria-label="Search conversations"
              className="w-full rounded-xl bg-slate-100 dark:bg-slate-800 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-slate-200 dark:focus:ring-slate-700"
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <ConversationSkeleton />
          ) : isError ? (
            <div className="px-5 py-16 text-center">
              <p className="text-sm font-medium">
                Couldn&apos;t load conversations
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-3 rounded-lg border px-3 py-1.5 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                Try again
              </button>
            </div>
          ) : filtered.length ? (
            filtered.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                selected={selectedConversation === conversation.id}
                currentUserId={user?.id}
                onClick={() => onSelectConversation(conversation.id)}
              />
            ))
          ) : search.trim() ? (
            <p className="px-5 py-16 text-center text-sm text-slate-400 dark:text-slate-500">
              No conversations match &ldquo;{search.trim()}&rdquo;.
            </p>
          ) : (
            <div className="px-5 py-16 text-center">
              <p className="text-sm font-medium">No conversations yet</p>

              <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">
                Start one with the + button.
              </p>
            </div>
          )}
        </div>
      </div>

      {dialog === "direct" && (
        <NewConversation
          onClose={() => setDialog(null)}
          onConversationCreated={onSelectConversation}
        />
      )}

      {dialog === "group" && (
        <CreateGroupDialog
          onClose={() => setDialog(null)}
          onGroupCreated={onSelectConversation}
        />
      )}
    </>
  );
}

function ConversationSkeleton() {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: 5 }).map((_, index) => (
        <div key={index} className="flex gap-3 rounded-2xl p-3">
          <div className="h-12 w-12 animate-pulse rounded-full bg-slate-100 dark:bg-slate-800" />

          <div className="flex-1 space-y-2 pt-1">
            <div className="h-3 w-24 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
            <div className="h-2 w-36 animate-pulse rounded bg-slate-100 dark:bg-slate-800" />
          </div>
        </div>
      ))}
    </div>
  );
}
