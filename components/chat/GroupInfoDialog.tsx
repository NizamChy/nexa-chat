"use client";

import { useState } from "react";
import { LogOut, ShieldCheck, UserPlus } from "lucide-react";

import Modal from "./Modal";
import UserSearch from "./UserSearch";

import { isGroupAdmin, useGroupActions } from "@/hooks/useConversations";
import { getApiErrorMessage } from "@/lib/api-client";
import { getInitials } from "@/lib/chat-utils";
import type { Conversation } from "@/types/conversation";

interface Props {
  conversation: Conversation;
  currentUserId?: string;
  onClose: () => void;
  onLeft: () => void;
}

/**
 * Group details. Every member sees the member
 * list and can leave; admins can also rename,
 * add, remove and promote.
 */
export default function GroupInfoDialog({
  conversation,
  currentUserId,
  onClose,
  onLeft,
}: Props) {
  const { rename, add, remove, promote } = useGroupActions(
    conversation.id,
  );

  const amAdmin = isGroupAdmin(conversation, currentUserId);

  const [name, setName] = useState(conversation.name ?? "");
  const [adding, setAdding] = useState(false);
  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  const busy =
    rename.isPending ||
    add.isPending ||
    remove.isPending ||
    promote.isPending;

  async function run(action: () => Promise<unknown>, fallback: string) {
    setError("");

    try {
      await action();
      return true;
    } catch (err) {
      setError(getApiErrorMessage(err, fallback));
      return false;
    }
  }

  const memberIds = conversation.participants.map((member) => member.id);

  const sortedMembers = [...conversation.participants].sort((a, b) => {
    if (a.id === currentUserId) return -1;
    if (b.id === currentUserId) return 1;
    return a.name.localeCompare(b.name);
  });

  return (
    <Modal
      title={conversation.name || "Group"}
      description={`${conversation.participants.length} members`}
      onClose={onClose}
      size="lg"
    >
      <div className="space-y-6 p-5">
        {amAdmin && (
          <form
            className="flex gap-2"
            onSubmit={(event) => {
              event.preventDefault();
              const value = name.trim();
              if (!value || value === conversation.name) return;
              run(() => rename.mutateAsync(value), "Couldn't rename the group.");
            }}
          >
            <label htmlFor="rename-group" className="sr-only">
              Group name
            </label>
            <input
              id="rename-group"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              className="min-w-0 flex-1 rounded-xl border px-4 py-2.5 text-sm outline-none focus:border-slate-900 dark:focus:border-slate-400"
            />
            <button
              type="submit"
              disabled={
                busy || !name.trim() || name.trim() === conversation.name
              }
              className="rounded-xl bg-slate-950 dark:bg-white px-4 text-sm font-medium text-white dark:text-slate-950 disabled:opacity-40"
            >
              Rename
            </button>
          </form>
        )}

        <section>
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              Members
            </h3>

            {amAdmin && !adding && (
              <button
                type="button"
                onClick={() => setAdding(true)}
                className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <UserPlus size={14} />
                Add people
              </button>
            )}
          </div>

          {adding && (
            <div className="mb-4 rounded-2xl border bg-slate-50 dark:bg-slate-950 p-3">
              <UserSearch
                autoFocus
                search={search}
                onSearchChange={setSearch}
                excludeIds={memberIds}
                disabled={busy}
                onPick={async (picked) => {
                  const ok = await run(
                    () => add.mutateAsync([picked.id]),
                    "Couldn't add that person.",
                  );
                  if (ok) setSearch("");
                }}
              />
              <button
                type="button"
                onClick={() => {
                  setAdding(false);
                  setSearch("");
                }}
                className="mt-2 w-full rounded-lg py-2 text-xs font-medium text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                Done
              </button>
            </div>
          )}

          <ul className="divide-y rounded-2xl border">
            {sortedMembers.map((member) => {
              const isMe = member.id === currentUserId;
              const isAdmin = conversation.admins?.includes(member.id);

              return (
                <li key={member.id} className="flex items-center gap-3 p-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                    {getInitials(member.name)}
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="flex items-center gap-2 truncate text-sm font-medium">
                      {member.name}
                      {isMe && (
                        <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
                          You
                        </span>
                      )}
                    </p>
                    <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                      {member.phone}
                    </p>
                  </div>

                  {isAdmin && (
                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
                      <ShieldCheck size={12} />
                      Admin
                    </span>
                  )}

                  {amAdmin && !isMe && (
                    <div className="flex shrink-0 gap-1">
                      {!isAdmin && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() =>
                            run(
                              () => promote.mutateAsync(member.id),
                              "Couldn't make them an admin.",
                            )
                          }
                          className="rounded-lg px-2 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
                        >
                          Make admin
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() =>
                          run(
                            () => remove.mutateAsync(member.id),
                            "Couldn't remove them.",
                          )
                        }
                        className="rounded-lg px-2 py-1 text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-40"
                      >
                        Remove
                      </button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>

        {error && (
          <p className="rounded-xl bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        {currentUserId && (
          <button
            type="button"
            disabled={busy}
            onClick={async () => {
              const ok = await run(
                () => remove.mutateAsync(currentUserId),
                "Couldn't leave the group.",
              );
              if (ok) onLeft();
            }}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 dark:border-red-900 py-3 text-sm font-medium text-red-600 dark:text-red-400 transition hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50"
          >
            <LogOut size={16} />
            Leave group
          </button>
        )}
      </div>
    </Modal>
  );
}
