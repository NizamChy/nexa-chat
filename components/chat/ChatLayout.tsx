"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { LogOut, MessageCircle, WifiOff } from "lucide-react";

import ConversationList from "./ConversationList";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";
import GroupInfoDialog from "./GroupInfoDialog";
import ThemeToggle from "@/components/ThemeToggle";

import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";

export default function ChatLayout() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-dvh w-full items-center justify-center bg-slate-100 dark:bg-slate-800">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-slate-950 dark:border-t-white" />
      </div>
    );
  }

  return <ChatScreen userId={user.id} userName={user.name} onLogout={logout} />;
}

function ChatScreen({
  userId,
  userName,
  onLogout,
}: {
  userId: string;
  userName: string;
  onLogout: () => void;
}) {
  const { conversations, isFetching } = useConversations();
  const socketStatus = useRealtimeMessages();

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [infoOpen, setInfoOpen] = useState(false);

  const activeConversation =
    conversations.find((conversation) => conversation.id === selectedId) ??
    null;

  /*
   * A just-created conversation may not be in the
   * list until the refetch lands, so keep the chat
   * pane open (showing a spinner) while fetching.
   */
  const chatOpen =
    Boolean(selectedId) && (Boolean(activeConversation) || isFetching);

  function select(id: string | null) {
    setSelectedId(id);
    setInfoOpen(false);
  }

  return (
    <main className="h-dvh w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
      <div className="mx-auto flex h-full w-full max-w-[1600px] overflow-hidden bg-white dark:bg-slate-900 shadow-xl">
        <aside
          className={`w-full flex-col border-r md:flex md:w-[350px] md:shrink-0 ${
            chatOpen ? "hidden" : "flex"
          }`}
        >
          <div className="flex items-center justify-between border-b px-5 py-4">
            <Link href="/" className="flex min-w-0 items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-950 dark:bg-white text-white dark:text-slate-950">
                <MessageCircle size={18} />
              </span>

              <span className="min-w-0">
                <span className="block text-sm font-bold">Nexa</span>
                <span className="block truncate text-[11px] text-slate-400 dark:text-slate-500">
                  {userName}
                </span>
              </span>
            </Link>

            <div className="flex shrink-0 items-center gap-1">
              <ThemeToggle className="text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100" />
              <button
                type="button"
                onClick={onLogout}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 dark:text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut size={17} />
              </button>
            </div>
          </div>

          {socketStatus === "reconnecting" && <ConnectionBanner />}

          <div className="min-h-0 flex-1">
            <ConversationList
              selectedConversation={selectedId}
              onSelectConversation={select}
            />
          </div>
        </aside>

        <section
          className={`min-w-0 flex-1 flex-col ${
            chatOpen ? "flex" : "hidden md:flex"
          }`}
        >
          {socketStatus === "reconnecting" && (
            <div className="md:hidden">
              <ConnectionBanner />
            </div>
          )}

          {activeConversation ? (
            <>
              <ChatHeader
                conversation={activeConversation}
                currentUserId={userId}
                onBack={() => select(null)}
                onOpenInfo={() => setInfoOpen(true)}
              />

              {/*
               * Keyed by conversation so scroll state
               * and the draft start fresh per chat.
               */}
              <MessageList
                key={activeConversation.id}
                conversation={activeConversation}
                currentUserId={userId}
              />

              <MessageInput
                key={`input-${activeConversation.id}`}
                conversationId={activeConversation.id}
              />

              {infoOpen && activeConversation.isGroup && (
                <GroupInfoDialog
                  conversation={activeConversation}
                  currentUserId={userId}
                  onClose={() => setInfoOpen(false)}
                  onLeft={() => select(null)}
                />
              )}
            </>
          ) : selectedId && isFetching ? (
            <div className="flex flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
              <div className="h-7 w-7 animate-spin rounded-full border-2 border-slate-300 dark:border-slate-700 border-t-slate-950 dark:border-t-white" />
            </div>
          ) : (
            <EmptyChat />
          )}
        </section>
      </div>
    </main>
  );
}

function ConnectionBanner() {
  return (
    <div
      role="status"
      className="flex items-center gap-2 bg-amber-50 dark:bg-amber-950/40 px-5 py-2 text-xs font-medium text-amber-800 dark:text-amber-300"
    >
      <WifiOff size={14} />
      Reconnecting… new messages will appear when you&apos;re back online.
    </div>
  );
}

function EmptyChat() {
  return (
    <div className="flex flex-1 items-center justify-center bg-slate-50 dark:bg-slate-950">
      <div className="max-w-sm px-6 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-950">
          <MessageCircle size={30} />
        </div>

        <h2 className="text-xl font-semibold">Your conversations</h2>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Pick a conversation on the left, or start a new one.
        </p>
      </div>
    </div>
  );
}
