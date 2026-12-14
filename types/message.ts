import type { User } from "./user";

export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  /** Only set when the API populates the sender. */
  sender?: User;
  text: string;
  createdAt: string;
  /** True while an optimistic message is in flight. */
  pending?: boolean;
}
