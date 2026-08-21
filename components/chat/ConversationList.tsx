"use client";

import { Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";

import ConversationItem from "./ConversationItem";
import NewConversation from "./NewConversation";
import CreateGroupDialog from "./CreateGroupDialog";

import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";

interface Props {
  selectedConversation: string | null;
  onSelectConversation: (id: string) => void;
}

export default function ConversationList({
  selectedConversation,
  onSelectConversation,
}: Props) {
  const { user } = useAuth();

  const {
    conversations,
    isLoading,
  } = useConversations();

  const [search, setSearch] = useState("");
  const [newConversationOpen, setNewConversationOpen] =
    useState(false);
  const [groupOpen, setGroupOpen] =
    useState(false);

  const filtered = useMemo(() => {
    const value = search.trim().toLowerCase();

    if (!value) return conversations;

    return conversations.filter(
      (conversation) => {
        const participantNames =
          conversation.participants
            .map((participant) =>
              participant.name.toLowerCase(),
            )
            .join(" ");

        return (
          conversation.name
            ?.toLowerCase()
            .includes(value) ||
          participantNames.includes(value)
        );
      },
    );
  }, [conversations, search]);

  return (
    <>
      <div className="flex h-full flex-col">
        <header className="border-b p-5">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                Messages
              </p>

              <h1 className="text-xl font-bold">
                Conversations
              </h1>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() =>
                  setGroupOpen(true)
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl border transition hover:bg-slate-50"
                aria-label="Create group"
              >
                <span className="text-lg">
                  +
                </span>
              </button>

              <button
                onClick={() =>
                  setNewConversationOpen(true)
                }
                className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-950 text-white transition hover:bg-slate-800"
                aria-label="New conversation"
              >
                <Plus size={18} />
              </button>
            </div>
          </div>

          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Search conversations"
              className="w-full rounded-xl bg-slate-100 py-3 pl-10 pr-4 text-sm outline-none focus:ring-2 focus:ring-slate-200"
            />
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-2">
          {isLoading ? (
            <ConversationSkeleton />
          ) : filtered.length ? (
            filtered.map((conversation) => (
              <ConversationItem
                key={conversation.id}
                conversation={conversation}
                selected={
                  selectedConversation ===
                  conversation.id
                }
                currentUserId={user?.id}
                onClick={() =>
                  onSelectConversation(
                    conversation.id,
                  )
                }
              />
            ))
          ) : (
            <div className="px-5 py-16 text-center">
              <p className="text-sm font-medium">
                No conversations yet
              </p>

              <p className="mt-2 text-xs text-slate-400">
                Start a new conversation to get started.
              </p>
            </div>
          )}
        </div>
      </div>

      <NewConversation
        open={newConversationOpen}
        onOpenChange={setNewConversationOpen}
        onConversationCreated={
          onSelectConversation
        }
      />

      <CreateGroupDialog
        open={groupOpen}
        onOpenChange={setGroupOpen}
        onGroupCreated={
          onSelectConversation
        }
      />
    </>
  );
}

function ConversationSkeleton() {
  return (
    <div className="space-y-2 p-2">
      {Array.from({ length: 5 }).map(
        (_, index) => (
          <div
            key={index}
            className="flex gap-3 rounded-2xl p-3"
          >
            <div className="h-12 w-12 animate-pulse rounded-full bg-slate-100" />

            <div className="flex-1 space-y-2 pt-1">
              <div className="h-3 w-24 animate-pulse rounded bg-slate-100" />
              <div className="h-2 w-36 animate-pulse rounded bg-slate-100" />
            </div>
          </div>
        ),
      )}
    </div>
  );
}