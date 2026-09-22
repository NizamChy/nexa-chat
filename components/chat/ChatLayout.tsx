"use client";

import { useEffect, useMemo, useState } from "react";
import { MessageCircle, LogOut } from "lucide-react";

import ConversationList from "./ConversationList";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import MessageInput from "./MessageInput";

import { useAuth } from "@/hooks/useAuth";

import { useConversations } from "@/hooks/useConversations";

import { useRealtimeMessages } from "@/hooks/useRealtimeMessages";
import Link from "next/link";

// try

export default function ChatLayout() {
  const { user, isAuthenticated, isLoading: authLoading, logout } = useAuth();

  const { conversations } = useConversations();

  const [selectedConversation, setSelectedConversation] = useState<
    string | null
  >(null);

  useRealtimeMessages();

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      window.location.href = "/login";
    }
  }, [authLoading, isAuthenticated]);

  const activeConversation = useMemo(
    () =>
      conversations.find(
        (conversation) => conversation.id === selectedConversation,
      ) ?? null,
    [conversations, selectedConversation],
  );

  if (authLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-slate-300 border-t-slate-950" />
      </div>
    );
  }

  return (
    <main className="h-screen overflow-hidden bg-slate-100">
      <div className="mx-auto flex h-full max-w-[1600px] overflow-hidden bg-white shadow-xl">
        <aside
          className={`w-full border-r md:w-[350px] ${
            selectedConversation ? "hidden md:block" : "block"
          }`}
        >
          <div className="flex h-full flex-col">
            <div className="flex items-center justify-between border-b px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white">
                  <Link href="/">
                    <MessageCircle size={18} />
                  </Link>
                </div>

                <div>
                  <p className="text-sm font-bold">Nexa</p>

                  <p className="text-[10px] text-slate-400">{user?.name}</p>
                </div>
              </div>

              <button
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-900"
                title="Log out"
              >
                <LogOut size={17} />
              </button>
            </div>

            <div className="min-h-0 flex-1">
              <ConversationList
                selectedConversation={selectedConversation}
                onSelectConversation={setSelectedConversation}
              />
            </div>
          </div>
        </aside>

        <section
          className={`flex min-w-0 flex-1 flex-col ${
            selectedConversation ? "flex" : "hidden md:flex"
          }`}
        >
          {activeConversation ? (
            <>
              <ChatHeader
                conversation={activeConversation}
                currentUserId={user?.id}
                onBack={() => setSelectedConversation(null)}
              />

              <MessageList
                conversationId={activeConversation.id}
                conversation={activeConversation}
              />

              <MessageInput conversationId={activeConversation.id} />
            </>
          ) : (
            <EmptyChat />
          )}
        </section>
      </div>
    </main>
  );
}

function EmptyChat() {
  return (
    <div className="flex flex-1 items-center justify-center bg-slate-50">
      <div className="max-w-sm px-6 text-center">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-900 text-white">
          <MessageCircle size={30} />
        </div>

        <h2 className="text-xl font-semibold">Your conversations</h2>

        <p className="mt-2 text-sm text-slate-500">
          Select a conversation from the sidebar to start chatting.
        </p>
      </div>
    </div>
  );
}
