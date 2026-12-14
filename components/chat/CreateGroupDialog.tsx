"use client";

import { X } from "lucide-react";
import { useState } from "react";

import Modal from "./Modal";
import UserSearch from "./UserSearch";

import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { getApiErrorMessage } from "@/lib/api-client";
import type { User } from "@/types/user";

interface Props {
  onClose: () => void;
  onGroupCreated: (id: string) => void;
}

/*
 * A group needs at least 3 members, and you are
 * one of them, so pick at least 2 others.
 */
const MIN_OTHERS = 2;

export default function CreateGroupDialog({
  onClose,
  onGroupCreated,
}: Props) {
  const { user } = useAuth();
  const { createGroup, isCreating } = useConversations();

  const [name, setName] = useState("");
  const [search, setSearch] = useState("");
  const [selectedUsers, setSelectedUsers] = useState<User[]>([]);
  const [error, setError] = useState("");

  function toggleUser(picked: User) {
    setSelectedUsers((current) =>
      current.some((item) => item.id === picked.id)
        ? current.filter((item) => item.id !== picked.id)
        : [...current, picked],
    );
  }

  async function handleCreate(event: React.FormEvent) {
    event.preventDefault();
    setError("");

    if (!name.trim()) {
      setError("Enter a group name.");
      return;
    }

    if (selectedUsers.length < MIN_OTHERS) {
      setError("Pick at least 2 people. A group has 3 or more members.");
      return;
    }

    try {
      const conversation = await createGroup({
        name: name.trim(),
        participantIds: selectedUsers.map((item) => item.id),
      });

      onClose();
      onGroupCreated(conversation.id);
    } catch (err) {
      setError(getApiErrorMessage(err, "Couldn't create the group."));
    }
  }

  return (
    <Modal
      title="Create group"
      description="Name the group and add at least 2 people."
      onClose={onClose}
      size="lg"
    >
      <form onSubmit={handleCreate} className="space-y-5 p-5">
        <div>
          <label
            htmlFor="group-name"
            className="mb-2 block text-sm font-medium"
          >
            Group name
          </label>

          <input
            id="group-name"
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Project Team"
            maxLength={80}
            className="w-full rounded-xl border px-4 py-3 text-sm outline-none focus:border-slate-900 dark:focus:border-slate-400"
          />
        </div>

        <div>
          <p className="mb-2 flex items-center justify-between text-sm font-medium">
            Members
            <span className="text-xs font-normal text-slate-400 dark:text-slate-500">
              {selectedUsers.length} selected
            </span>
          </p>

          {selectedUsers.length > 0 && (
            <div className="mb-3 flex flex-wrap gap-2">
              {selectedUsers.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => toggleUser(item)}
                  className="flex items-center gap-1 rounded-full bg-slate-900 dark:bg-slate-100 py-1.5 pl-3 pr-2 text-xs font-medium text-white dark:text-slate-950 hover:bg-slate-700 dark:hover:bg-slate-300"
                  aria-label={`Remove ${item.name}`}
                >
                  {item.name}
                  <X size={13} />
                </button>
              ))}
            </div>
          )}

          <UserSearch
            search={search}
            onSearchChange={setSearch}
            excludeIds={user?.id ? [user.id] : []}
            selectedIds={selectedUsers.map((item) => item.id)}
            onPick={toggleUser}
          />
        </div>

        {error && (
          <p className="rounded-xl bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isCreating}
          className="w-full rounded-xl bg-slate-950 dark:bg-white py-3 text-sm font-medium text-white dark:text-slate-950 transition hover:bg-slate-800 dark:hover:bg-slate-200 disabled:opacity-50"
        >
          {isCreating ? "Creating…" : "Create group"}
        </button>
      </form>
    </Modal>
  );
}
