import type { User } from "./user";
import type { Message } from "./message";

export interface Conversation {
  id: string;

  name?: string | null;

  type?: "direct" | "group";

  isGroup: boolean;

  participants: User[];

  /**
   * Some API responses may provide the other
   * participant separately instead of inside
   * participants[].
   */
  otherParticipant?: User | null;

  admins?: string[];

  lastMessage?: Message | null;

  updatedAt?: string;
}

export interface MessagePage {
  messages: Message[];
  nextCursor?: string | null;
  hasMore?: boolean;
}