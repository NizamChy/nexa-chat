"use client";

import { Search, X } from "lucide-react";
import { useEffect, useState } from "react";

import { useUsers } from "@/hooks/useUsers";
import { useConversations } from "@/hooks/useConversations";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConversationCreated: (id: string) => void;
}

export default function NewConversation({
  open,
  onOpenChange,
  onConversationCreated,
}: Props) {
  const [search, setSearch] = useState("");

  const {
    data: users = [],
    isLoading,
  } = useUsers(search);

  const {
    startConversation,
    isCreating,
  } = useConversations();

  useEffect(() => {
    if (!open) setSearch("");
  }, [open]);

  if (!open) return null;

  async function handleSelect(
    userId: string,
  ) {
    try {
      const conversation =
        await startConversation(userId);

      onOpenChange(false);
      onConversationCreated(
        conversation.id,
      );
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="font-semibold">
              New conversation
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Search by name or phone number.
            </p>
          </div>

          <button
            onClick={() =>
              onOpenChange(false)
            }
            className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-slate-100"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-5">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              autoFocus
              value={search}
              onChange={(event) =>
                setSearch(event.target.value)
              }
              placeholder="Name or phone number"
              className="w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div className="mt-4 max-h-72 overflow-y-auto">
            {search.trim().length < 2 ? (
              <p className="py-8 text-center text-xs text-slate-400">
                Type at least 2 characters.
              </p>
            ) : isLoading ? (
              <p className="py-8 text-center text-sm text-slate-400">
                Searching...
              </p>
            ) : users.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-400">
                No users found.
              </p>
            ) : (
              users.map((user) => (
                <button
                  key={user.id}
                  disabled={isCreating}
                  onClick={() =>
                    handleSelect(user.id)
                  }
                  className="flex w-full items-center gap-3 rounded-xl p-3 text-left hover:bg-slate-50 disabled:opacity-50"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-xs font-bold">
                    {user.name
                      .slice(0, 2)
                      .toUpperCase()}
                  </div>

                  <div>
                    <p className="text-sm font-medium">
                      {user.name}
                    </p>

                    <p className="text-xs text-slate-400">
                      {user.phone}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}