"use client";

import { Check, Search } from "lucide-react";

import { useUsers } from "@/hooks/useUsers";
import { getInitials } from "@/lib/chat-utils";
import type { User } from "@/types/user";

interface Props {
  search: string;
  onSearchChange: (value: string) => void;
  excludeIds: string[];
  selectedIds?: string[];
  disabled?: boolean;
  onPick: (user: User) => void;
  autoFocus?: boolean;
}

/**
 * Search box plus results, shared by "new
 * conversation", "create group" and "add members".
 */
export default function UserSearch({
  search,
  onSearchChange,
  excludeIds,
  selectedIds = [],
  disabled = false,
  onPick,
  autoFocus = false,
}: Props) {
  const { users, tooShort, isSearching, isError } = useUsers(
    search,
    excludeIds,
  );

  return (
    <div>
      <div className="relative">
        <Search
          size={18}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500"
        />

        <input
          autoFocus={autoFocus}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by name or phone"
          aria-label="Search people"
          className="w-full rounded-xl border bg-white dark:bg-slate-900 py-3 pl-10 pr-4 text-sm outline-none focus:border-slate-900 dark:focus:border-slate-400"
        />
      </div>

      <div className="mt-3 max-h-64 overflow-y-auto">
        {tooShort ? (
          <p className="py-6 text-center text-xs text-slate-400 dark:text-slate-500">
            Type at least 2 characters.
          </p>
        ) : isSearching ? (
          <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">
            Searching…
          </p>
        ) : isError ? (
          <p className="py-6 text-center text-sm text-red-500 dark:text-red-400">
            Search failed. Try again.
          </p>
        ) : users.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-400 dark:text-slate-500">
            No people found.
          </p>
        ) : (
          users.map((user) => {
            const selected = selectedIds.includes(user.id);

            return (
              <button
                key={user.id}
                type="button"
                disabled={disabled}
                onClick={() => onPick(user)}
                aria-pressed={selectedIds.length ? selected : undefined}
                className={`flex w-full items-center gap-3 rounded-xl p-3 text-left transition disabled:opacity-50 ${
                  selected ? "bg-slate-100 dark:bg-slate-800" : "hover:bg-slate-50 dark:hover:bg-slate-800/60"
                }`}
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-200 dark:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200">
                  {getInitials(user.name)}
                </div>

                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{user.name}</p>
                  <p className="truncate text-xs text-slate-400 dark:text-slate-500">
                    {user.phone}
                  </p>
                </div>

                {selected && (
                  <Check size={17} className="shrink-0 text-slate-900 dark:text-slate-100" />
                )}
              </button>
            );
          })
        )}
      </div>
    </div>
  );
}
