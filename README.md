# Nexa Chat

A real-time 1-to-1 and group chat app built with Next.js and Tailwind CSS on top of the Chat API provided for the take-home task.

- **Chat app (Part 1):** https://nexa-chat-murex.vercel.app/chat
- **Landing page (Part 2):** https://nexa-chat-murex.vercel.app

## Contents

1. [How Nexa Chat works](#how-nexa-chat-works)
2. [Features](#features)
3. [Tech stack](#tech-stack)
4. [Getting started](#getting-started)
5. [API reference (as used)](#api-reference-as-used)
6. [Real-time messaging](#real-time-messaging)
7. [Part 3: Thought process](#part-3-thought-process)
8. [Part 2: Design decisions](#part-2-design-decisions)
9. [AI usage](#ai-usage)
10. [API issues and observations](#api-issues-and-observations)
11. [Improvements with more time](#improvements-with-more-time)
12. [Project structure](#project-structure)
13. [Deployment](#deployment)

---

## How Nexa Chat works

### The short answer

| Question | Answer |
| --- | --- |
| Is this repo only a frontend? | **Yes.** This repository is a Next.js frontend. It contains no server code and no database. |
| Is there a backend? | Yes, but it is **not ours**. It is the Chat API provided with the take-home task, at `https://frontend-task-chatapp.onrender.com`. |
| What is the backend made of? | Its response headers say **Express** (Node.js), hosted on **Render**, behind **Cloudflare**. It exposes a REST API under `/api` and a **Socket.IO** server at the root origin. Swagger docs are at `/docs`. |
| Is there a database? | Yes, on the backend side. Its error messages (`Cast to ObjectId failed ... for model "Conversation"`) show **MongoDB through Mongoose**. We have no direct access to it. |
| Where are chats saved? | Users, conversations, groups and messages are all stored in that backend's MongoDB. Nothing is stored on Vercel and nothing is stored in this repo. |
| Where do chats come from? | Message history and the conversation list come from the **REST API**. New messages arrive live over **Socket.IO**. |
| What is stored in the browser? | Only three `localStorage` keys: `nexa_chat_token` (the JWT), `nexa_chat_user` (the signed-in user, for an instant first paint) and `nexa_theme` (light or dark). Fetched data lives in the TanStack Query cache in memory and is gone after a reload. |
| How does login work? | `POST /auth/login` with a phone number and name. An unknown phone number is registered automatically. The API returns a **JWT**, which is sent as `Authorization: Bearer <token>` on REST calls and as `auth: { token }` in the Socket.IO handshake. There are no passwords. |
| Where is it hosted? | The frontend is on **Vercel** (auto-deploys from `main`). The backend is on **Render**, run by the task provider. |

### Architecture

```text
 Browser (Next.js app, static pages from Vercel)
 ┌───────────────────────────────────────────────────────────────┐
 │ React components  ──▶  hooks (useConversations, useMessages,  │
 │                         useRealtimeMessages, useAuth ...)     │
 │                              │                                │
 │                 TanStack Query cache (in memory)              │
 │                 ▲                           ▲                 │
 │   Axios (REST)  │                           │ socket.io-client│
 │   localStorage: JWT, user, theme            │                 │
 └─────────────────┼───────────────────────────┼─────────────────┘
                   │ HTTPS                     │ WebSocket
                   ▼                           ▼
 ┌───────────────────────────────────────────────────────────────┐
 │ Chat API (Express + Socket.IO on Render, behind Cloudflare)   │
 │   /api/auth  /api/users  /api/conversations  /api/messages    │
 └───────────────────────────────┬───────────────────────────────┘
                                 ▼
                     MongoDB (via Mongoose): users,
                     conversations, groups, messages
```

### The life of a message

1. **Opening a chat.** `useMessages` calls `GET /conversations/:id/messages?limit=30`. The API returns the newest messages first. The app normalizes them, sorts them oldest-first and keeps them in the TanStack Query cache.
2. **Scrolling up.** When you reach the top, the app asks for older messages with `before=<id of the oldest loaded message>` until `hasMore` is `false`.
3. **Sending.** `MessageInput` calls `POST /messages`. The message appears immediately as a pending bubble (optimistic update). When the server answers, the pending bubble is replaced by the saved message. If the request fails, the bubble is removed and the text goes back into the input.
4. **Receiving.** The server pushes `message:new` over Socket.IO to everyone in the conversation except the sender's own socket. `useRealtimeMessages` adds the message to that conversation's cache and moves the conversation to the top of the sidebar.
5. **Group changes.** `conversation:updated` triggers a refetch of the conversation list. Group actions (rename, add/remove people, promote admin, leave) write the API's response straight into the cache, so the UI updates without waiting for a refetch.
6. **Reconnecting.** If the socket drops, a "Reconnecting..." banner appears. After reconnecting, cached queries are refetched, so messages missed while offline show up.

### Things worth knowing

- **Cold starts.** The API runs on Render's free tier, which sleeps when idle. The first request after a quiet period can take 30 to 60 seconds. This is backend behavior, not a frontend bug.
- **We don't own the data.** Everything lives in the provider's shared database. There is no endpoint for deleting messages, conversations or accounts, so test data stays there. Other candidates use the same API, which is why user search can show unfamiliar people.
- **Security trade-offs.** The JWT lives in `localStorage`, which is simple but readable by any script on the page, so the app must avoid XSS. The API allows any origin (`Access-Control-Allow-Origin: *`) and login needs only a phone number and name, which is fine for a demo but not for real users.
- **No server code here.** Every page is a static, client-rendered page (`○ (Static)` in the build output). There are no API routes, no server actions and no environment secrets: both `NEXT_PUBLIC_*` variables are public URLs.
- **A 401 logs you out.** If the API ever rejects the token, the Axios interceptor clears the session and sends you back to `/login`.

---

## Features

- Phone number + name login, with automatic registration for new numbers
- Search users by name or phone number
- 1-to-1 conversations and group conversations
- Group management: rename, add people, remove people, promote admins, leave group
- Conversation history with infinite scroll that keeps your scroll position
- Real-time messages over Socket.IO, delivered only to the right conversation
- Optimistic sending: messages appear instantly and are restored to the input if sending fails
- Connection banner and automatic refetch after a reconnect
- Day separators, grouped bubbles and timestamps
- Jump-to-latest button when you have scrolled up
- **Light and dark mode**: follows your OS setting until you pick one with the sun/moon button, remembers the choice and never flashes the wrong theme on load
- Loading, empty and error states
- Responsive layout for desktop and mobile

### Dark mode, briefly

- A tiny inline script in `<head>` (`lib/theme.ts`) runs before the first paint. It reads `localStorage.nexa_theme` and falls back to `prefers-color-scheme`, then sets the `dark` class on `<html>`.
- Tailwind's `dark:` variants (`@custom-variant dark` in `app/globals.css`) style everything from that class.
- `hooks/useTheme.ts` watches the class with `useSyncExternalStore`, so every toggle on the page stays in sync without a context provider.
- `components/ThemeToggle.tsx` renders both icons and lets CSS pick one, so the server HTML is already correct.
- The toggle is in the chat sidebar header and on the login page. The marketing landing page is dark by design and stays dark.

---

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4, lucide-react icons
- **Data:** TanStack Query 5, Axios
- **Real-time:** socket.io-client 4
- **Backend (provided, not in this repo):** Express + Socket.IO + MongoDB/Mongoose on Render
- **Hosting:** Vercel

---

## Getting started

### Prerequisites

- Node.js 20.9 or newer (required by Next.js 16)
- npm

### Install

```bash
git clone https://github.com/NizamChy/nexa-chat.git
cd nexa-chat
npm install
```

### Environment variables

Create `.env.local` in the project root:

```env
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

The REST API lives under `/api`. Socket.IO connects to the **root origin**: do not add `/api` to the socket URL.

### Run

```bash
npm run dev      # http://localhost:3000
npm run lint
npm run build    # production build
npm start        # serve the production build
```

---

## API reference (as used)

Full docs: https://frontend-task-chatapp.onrender.com/docs/

All protected requests send `Authorization: Bearer <token>`. Errors look like `{ "error": { "message": "...", "code": "NO_TOKEN" } }`.

### Auth

| Method | Path | Body / notes |
| --- | --- | --- |
| `POST` | `/auth/login` | `{ "phone": "+15551234567", "name": "Ada Lovelace" }`. Registers unknown numbers. Returns a token and the user. |
| `GET` | `/auth/me` | The current user. |

### Users

| Method | Path | Notes |
| --- | --- | --- |
| `GET` | `/users/search?q=<term>` | Search by name or phone. |

### Conversations

| Method | Path | Body / notes |
| --- | --- | --- |
| `GET` | `/conversations` | Returns `{ data: [...] }`. |
| `POST` | `/conversations` | `{ "userId": "USER_ID" }` starts a direct chat. |
| `GET` | `/conversations/{id}/messages?limit&before` | Returns `{ messages: [newest first], hasMore }`. `before` is a message `_id`. |

### Groups

| Method | Path | Body / notes |
| --- | --- | --- |
| `POST` | `/conversations/group` | `{ "name": "Project Team", "participantIds": ["USER_ID_1", "USER_ID_2"] }` |
| `PATCH` | `/conversations/{id}` | Rename. |
| `POST` | `/conversations/{id}/participants` | Add people. |
| `DELETE` | `/conversations/{id}/participants/{userId}` | Remove someone, or leave when it is your own id. |
| `POST` | `/conversations/{id}/admins` | Promote to admin. |

Group endpoints return the full, populated group, which the app writes straight into its cache.

### Messages

| Method | Path | Body / notes |
| --- | --- | --- |
| `POST` | `/messages` | `{ "conversationId": "ID", "text": "Hello!" }`. Returns `{ _id, conversation, sender, text, createdAt }`. |

### Real response shapes

The Swagger spec is intentionally request-only, so these were found by calling the API:

```jsonc
// GET /conversations → { "data": [ ... ] }
// direct conversation
{ "_id": "...", "type": "direct",
  "participant": { "_id": "...", "name": "...", "phone": "..." },
  "lastMessage": { "text": "...", "sender": "USER_ID", "createdAt": "..." } }

// group conversation
{ "_id": "...", "type": "group", "name": "Team",
  "createdBy": "USER_ID", "admins": ["USER_ID"],
  "participants": [{ "_id": "...", "name": "...", "phone": "..." }],
  "lastMessage": {} }   // an empty object when there are no messages yet
```

`lib/normalize.ts` turns all of these, and the socket payloads, into the app's own `Conversation` and `Message` types.

---

## Real-time messaging

The socket connects to `https://frontend-task-chatapp.onrender.com` with `auth: { token }`. A bad token fails with `connect_error: "Invalid token"`.

| Direction | Event | Payload |
| --- | --- | --- |
| Client → server | `message:send` | `{ conversationId, text }`, acknowledged with `{ ok: true }`. The app sends over REST instead, so it gets the saved message back. |
| Server → client | `message:new` | `{ id, conversation, sender, text, createdAt }`. `sender` is a user id string and `createdAt` is epoch milliseconds. Not echoed to the sender's own socket. |
| Server → client | `conversation:updated` | Something about a conversation changed (new message, group edit). The app refetches the list. |

---

## Part 3: Thought process

### Architecture and technical decisions

I chose Next.js with TypeScript because it provides a structured React-based application architecture while giving me strong type safety and a straightforward deployment path through Vercel.

Tailwind CSS was used for styling because it allowed me to build the responsive chat interface quickly while keeping styling close to the components.

For server state and API data, I used TanStack Query. It provides caching, loading/error states, pagination support, and makes it easier to keep conversation and message data synchronized.

Axios is used as the HTTP client for REST API requests.

For real-time communication, I used Socket.io Client because the provided API exposes Socket.io events for new messages and conversation updates.

The application separates API logic, hooks, UI components, and utility functions so that the implementation remains easier to maintain and extend.

### Trade-offs

I prioritized a clean and focused chat experience rather than adding a large number of secondary features.

TanStack Query adds an additional dependency, but the benefits of caching, pagination, mutation handling, and query invalidation were useful for this application.

For real-time updates, Socket.io is used alongside REST rather than replacing REST completely. REST remains useful for initial data fetching and message history, while Socket.io handles live updates.

---

## Part 2: Design decisions

For the chat interface, I focused on making the conversation area the primary visual element because messaging is the core functionality of the assignment.

The UI uses a clean layout with:

- Conversation sidebar
- Chat header
- Message history
- Message composer
- Responsive behavior
- Loading and empty states

The design uses a restrained color palette and rounded components to keep the interface modern without making the chat area visually distracting. The same slate palette is inverted for dark mode, so both themes feel like one product.

I also paid particular attention to scrolling behavior.

When the user is already near the bottom of the conversation, new messages automatically scroll into view.

If the user has intentionally scrolled upward to read older messages, the application does not force them back to the bottom. Instead, a jump-to-latest control is provided.

Older messages are loaded when the user reaches the top of the conversation while preserving the current scroll position.

---

## AI usage

I used AI tools during development as a development assistant.

AI was used for:

- Discussing implementation approaches
- Debugging issues
- Reviewing component structure
- Helping reason about API integration
- Identifying potential edge cases
- Drafting and refining parts of the documentation

I did not rely on AI output blindly. Generated suggestions were reviewed against the actual API behavior and existing project code before being used.

Where suggestions did not match the provided API or the application's existing behavior, I adjusted or rejected them.

The final implementation, integration decisions, debugging, testing, and project-specific changes were reviewed and adapted manually.

---

## API issues and observations

- **No response schemas.** The Swagger documentation intentionally defines requests only, so the real response shapes (above) had to be discovered by calling the API.
- **Two different base URLs.** REST uses `.../api`, Socket.IO uses the root origin. The app keeps them in separate environment variables.
- **Inconsistent shapes.** A direct conversation has `participant`, a group has `participants`. `sender` is a populated object in some places and a plain id in others. An empty `lastMessage` is `{}` rather than `null`. The REST message has `_id`, the socket message has `id`. All of this is handled in `lib/normalize.ts`.
- **Cursor pagination without a cursor.** The messages endpoint returns `hasMore` but no next cursor. The app uses the `_id` of the oldest loaded message as `before`.
- **The sender gets no echo.** `message:new` is not sent to the sender's own socket, so the sender relies on the `POST /messages` response.
- **Cold starts.** The free Render instance sleeps when idle, so the first request can be slow.
- **No deletes.** There is no way to delete messages, conversations or accounts.

---

## Improvements with more time

Done since the first submission: optimistic sending, a full group management UI, reconnection handling, and light/dark mode.

Still worth adding:

- Message delivery and read indicators
- Typing indicators
- Better conversation search and filtering
- Retry for failed messages (today the text goes back into the input)
- An automated test suite: API failures, Socket.IO reconnection, pagination edge cases, simultaneous messages from several users
- Accessibility testing with screen readers
- Offline support

---

## Project structure

```text
.
├── app/
│   ├── layout.tsx          # root layout, fonts, no-flash theme script
│   ├── page.tsx            # landing page (Part 2)
│   ├── login/page.tsx      # phone + name login
│   ├── chat/page.tsx       # chat app (Part 1)
│   └── globals.css         # Tailwind, theme variables, dark variant
├── components/
│   ├── chat/               # sidebar, header, message list, bubbles, dialogs
│   ├── landing/            # hero, features, product preview, CTA
│   └── ThemeToggle.tsx
├── hooks/                  # useAuth, useConversations, useMessages,
│                           # useRealtimeMessages, useUsers, useTheme
├── lib/
│   ├── api/                # one file per API area (auth, users, ...)
│   ├── api-client.ts       # Axios instance, token header, 401 handling
│   ├── normalize.ts        # API shapes → app types
│   ├── chat-cache.ts       # helpers for updating the query cache
│   ├── chat-utils.ts       # initials, dates, labels
│   ├── storage.ts          # localStorage for token and user
│   └── theme.ts            # theme script and helpers
├── providers/              # TanStack Query provider
└── types/                  # User, Conversation, Message, auth types
```

---

## Deployment

The frontend is deployed on Vercel.

1. Set `NEXT_PUBLIC_API_URL` and `NEXT_PUBLIC_SOCKET_URL` in the Vercel project settings.
2. Push to `main`. Vercel builds with `npm run build` and deploys automatically.

The backend is not deployed from this repo. It is the task provider's service on Render.
