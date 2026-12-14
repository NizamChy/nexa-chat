"use client";

import { useState } from "react";

import Modal from "./Modal";
import UserSearch from "./UserSearch";

import { useAuth } from "@/hooks/useAuth";
import { useConversations } from "@/hooks/useConversations";
import { getApiErrorMessage } from "@/lib/api-client";

interface Props {
  onClose: () => void;
  onConversationCreated: (id: string) => void;
}

/**
 * Mounted only while open, so its state starts
 * fresh every time.
 */
export default function NewConversation({
  onClose,
  onConversationCreated,
}: Props) {
  const { user } = useAuth();
  const { startConversation, isCreating } = useConversations();

  const [search, setSearch] = useState("");
  const [error, setError] = useState("");

  async function handleSelect(userId: string) {
    setError("");

    try {
      const conversation = await startConversation(userId);

      onClose();
      onConversationCreated(conversation.id);
    } catch (err) {
      setError(
        getApiErrorMessage(err, "Couldn't start the conversation."),
      );
    }
  }

  return (
    <Modal
      title="New conversation"
      description="Find someone by name or phone number."
      onClose={onClose}
    >
      <div className="p-5">
        <UserSearch
          autoFocus
          search={search}
          onSearchChange={setSearch}
          excludeIds={user?.id ? [user.id] : []}
          disabled={isCreating}
          onPick={(picked) => handleSelect(picked.id)}
        />

        {error && (
          <p className="mt-3 rounded-xl bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-600 dark:text-red-400">
            {error}
          </p>
        )}
      </div>
    </Modal>
  );
}
