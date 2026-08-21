export interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  sender?: {
    id: string;
    name: string;
    phone?: string;
  };
  text: string;
  createdAt: string;
}