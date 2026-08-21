"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import {
  getConversations,
  startDirectConversation,
} from "@/lib/api/conversations";

import { createGroup } from "@/lib/api/groups";

export const CONVERSATIONS_KEY = [
  "conversations",
];

export function useConversations() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: CONVERSATIONS_KEY,
    queryFn: getConversations,
  });

  const directMutation = useMutation({
    mutationFn: startDirectConversation,

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_KEY,
      });
    },
  });

  const groupMutation = useMutation({
    mutationFn: ({
      name,
      participantIds,
    }: {
      name: string;
      participantIds: string[];
    }) =>
      createGroup(name, participantIds),

    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: CONVERSATIONS_KEY,
      });
    },
  });

  return {
    ...query,

    conversations: query.data ?? [],

    startConversation:
      directMutation.mutateAsync,

    createGroup:
      groupMutation.mutateAsync,

    isCreating:
      directMutation.isPending ||
      groupMutation.isPending,
  };
}