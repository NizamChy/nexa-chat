"use client";

import { Search, X } from "lucide-react";
import { useState } from "react";

import { useUsers } from "@/hooks/useUsers";
import { useConversations } from "@/hooks/useConversations";
import type { User } from "@/types/user";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGroupCreated: (id: string) => void;
}

export default function CreateGroupDialog({
  open,
  onOpenChange,
  onGroupCreated,
}: Props) {
  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] =
    useState<User[]>([]);
  const [error, setError] = useState("");

  const { data: users = [] } =
    useUsers(search);

  const {
    createGroup,
    isCreating,
  } = useConversations();

  if (!open) return null;

  function toggleUser(user: User) {
    setSelectedUsers((current) => {
      const exists = current.some(
        (item) => item.id === user.id,
      );

      if (exists) {
        return current.filter(
          (item) => item.id !== user.id,
        );
      }

      return [...current, user];
    });
  }

  async function handleCreate() {
    setError("");

    if (!name.trim()) {
      setError("Enter a group name.");
      return;
    }

    if (selectedUsers.length === 0) {
      setError(
        "Select at least one participant.",
      );
      return;
    }

    try {
      const conversation =
        await createGroup({
          name: name.trim(),
          participantIds:
            selectedUsers.map(
              (user) => user.id,
            ),
        });

      setName("");
      setSearch("");
      setSelectedUsers([]);
      onOpenChange(false);
      onGroupCreated(
        conversation.id,
      );
    } catch {
      setError(
        "Unable to create the group.",
      );
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b p-5">
          <div>
            <h2 className="font-semibold">
              Create group
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Add people to start a group conversation.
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

        <div className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium">
              Group name
            </label>

            <input
              value={name}
              onChange={(event) =>
                setName(event.target.value)
              }
              placeholder="Project Team"
              className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium">
              Participants
            </label>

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
                placeholder="Search users"
                className="w-full rounded-xl border py-3 pl-10 pr-4 text-sm outline-none focus:border-slate-900"
              />
            </div>

            {selectedUsers.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                {selectedUsers.map(
                  (user) => (
                    <button
                      key={user.id}
                      onClick={() =>
                        toggleUser(user)
                      }
                      className="rounded-full bg-slate-100 px-3 py-1.5 text-xs font-medium"
                    >
                      {user.name} ×
                    </button>
                  ),
                )}
              </div>
            )}

            {search.length >= 2 && (
              <div className="mt-3 max-h-48 overflow-y-auto rounded-xl border">
                {users.map((user) => {
                  const selected =
                    selectedUsers.some(
                      (item) =>
                        item.id === user.id,
                    );

                  return (
                    <button
                      key={user.id}
                      onClick={() =>
                        toggleUser(user)
                      }
                      className={`flex w-full items-center gap-3 p-3 text-left ${
                        selected
                          ? "bg-slate-100"
                          : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-200 text-xs font-bold">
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
                  );
                })}
              </div>
            )}
          </div>

          {error && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-600">
              {error}
            </p>
          )}

          <button
            onClick={handleCreate}
            disabled={isCreating}
            className="w-full rounded-xl bg-slate-950 py-3 text-sm font-medium text-white disabled:opacity-50"
          >
            {isCreating
              ? "Creating..."
              : "Create group"}
          </button>
        </div>
      </div>
    </div>
  );
}