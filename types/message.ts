import type { User } from "./user";
export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: User;
  text: string;
  createdAt: string;
}

// export interface Message {
//   id: string;
//   conversationId: string;
//   senderId: string;
//   sender?: {
//     id: string;
//     name: string;
//     phone?: string;
//   };
//   text: string;
//   createdAt: string;
// }