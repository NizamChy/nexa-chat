## Topics
1. Project overview
2. Setup / installation
3. Environment variables
4. Run instructions
5. Tech stack
6. Part 3 — Thought Process
7. API issues / observations
8. Deployment information

---

````md
# Chat App — (Nexa Chat)

A real-time 1-to-1 and group chat application built with Next.js and Tailwind CSS using the provided Chat API.

## Live Demo

### Part 1 — Chat Application
https://nexa-chat-murex.vercel.app/chat

### Part 2 — Landing Page
https://nexa-chat-murex.vercel.app

---

## Features

- Phone number + name based login
- Automatic registration for new phone numbers
- Search users by name or phone number
- Start 1-to-1 conversations
- Create group conversations
- View conversation history
- Send messages
- Real-time message updates using Socket.io
- Message timestamps
- Loading states
- Empty states
- Error handling
- Auto-scroll to the latest message
- Preserve scroll position while loading older messages
- Jump-to-latest-message button
- Responsive chat interface

---

# Tech Stack

## Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Lucide React

## Data & Networking

- TanStack Query
- Axios
- Socket.io Client

## API

- REST API
- WebSocket / Socket.io
- JWT authentication

## Deployment

- Vercel

---

# Getting Started

## Prerequisites

Make sure you have installed:

- Node.js 18+
- npm

You can verify your versions:

```bash
node -v
npm -v
````

---

## Installation

Clone the repository:

```bash
git clone https://github.com/NizamChy/nexa-chat.git
```

Go into the project directory:

```bash
cd nexa-chat
```

Install dependencies:

```bash
npm install
```

---

# Environment Variables

Create a `.env.local` file in the root of the project.

```env
NEXT_PUBLIC_API_URL=https://frontend-task-chatapp.onrender.com/api
NEXT_PUBLIC_SOCKET_URL=https://frontend-task-chatapp.onrender.com
```

### API URL

The REST API uses:

```text
https://frontend-task-chatapp.onrender.com/api
```

### Socket URL

The Socket.io connection uses the root server origin:

```text
https://frontend-task-chatapp.onrender.com
```

Do not add `/api` to the Socket.io URL.

---

# Run Locally

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

---

# Production Build

To verify the production build locally:

```bash
npm run build
```

Then:

```bash
npm start
```

The application will run using the production build.

---

# API Documentation

The provided API documentation is available at:

[https://frontend-task-chatapp.onrender.com/docs/](https://frontend-task-chatapp.onrender.com/docs/)

The application uses the provided API directly.

Authentication is handled using JWT. The token is sent with protected REST requests using:

```text
Authorization: Bearer <token>
```

The same token is provided during the Socket.io handshake.

---

# API Endpoints Used

## Authentication

### Login / Register

```http
POST /auth/login
```

Request:

```json
{
  "phone": "+15551234567",
  "name": "Ada Lovelace"
}
```

### Current User

```http
GET /auth/me
```

---

## Users

### Search Users

```http
GET /users/search?q=<search-term>
```

---

## Conversations

### Get Conversations

```http
GET /conversations
```

### Start Direct Conversation

```http
POST /conversations
```

Request:

```json
{
  "userId": "USER_ID"
}
```

### Get Messages

```http
GET /conversations/{id}/messages
```

Optional query parameters:

```text
limit
before
```

---

## Groups

### Create Group

```http
POST /conversations/group
```

Request:

```json
{
  "name": "Project Team",
  "participantIds": [
    "USER_ID_1",
    "USER_ID_2"
  ]
}
```

### Add Participants

```http
POST /conversations/{id}/participants
```

### Remove / Leave Group

```http
DELETE /conversations/{id}/participants/{userId}
```

### Promote Admin

```http
POST /conversations/{id}/admins
```

### Rename Group

```http
PATCH /conversations/{id}
```

---

## Messages

### Send Message

```http
POST /messages
```

Request:

```json
{
  "conversationId": "CONVERSATION_ID",
  "text": "Hello!"
}
```

---

# Real-Time Messaging

The application uses Socket.io for real-time updates.

Socket connection:

```text
https://frontend-task-chatapp.onrender.com
```

The JWT is sent through the Socket.io authentication handshake.

### Client → Server

```text
message:send
```

Payload:

```json
{
  "conversationId": "CONVERSATION_ID",
  "text": "Hello!"
}
```

### Server → Client

```text
message:new
```

Used to receive newly created messages without refreshing the page.

The application also listens for:

```text
conversation:updated
```

to keep group conversation information synchronized.

---

# Part 3 — Thought Process

## Part 1 — Architecture & Technical Decisions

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

# Part 2 — Design Decisions

For the chat interface, I focused on making the conversation area the primary visual element because messaging is the core functionality of the assignment.

The UI uses a clean layout with:

* Conversation sidebar
* Chat header
* Message history
* Message composer
* Responsive behavior
* Loading and empty states

The design uses a restrained color palette and rounded components to keep the interface modern without making the chat area visually distracting.

I also paid particular attention to scrolling behavior.

When the user is already near the bottom of the conversation, new messages automatically scroll into view.

If the user has intentionally scrolled upward to read older messages, the application does not force them back to the bottom. Instead, a jump-to-latest control is provided.

Older messages are loaded when the user reaches the top of the conversation while preserving the current scroll position.

---

# AI Usage

I used AI tools during development as a development assistant.

AI was used for:

* Discussing implementation approaches
* Debugging issues
* Reviewing component structure
* Helping reason about API integration
* Identifying potential edge cases
* Drafting and refining parts of the documentation

I did not rely on AI output blindly. Generated suggestions were reviewed against the actual API behavior and existing project code before being used.

Where suggestions did not match the provided API or the application's existing behavior, I adjusted or rejected them.

The final implementation, integration decisions, debugging, testing, and project-specific changes were reviewed and adapted manually.

---

# API Issues & Observations

The provided Swagger documentation intentionally does not define response bodies or status codes, so the actual API responses needed to be inspected during implementation.

One important distinction was the Socket.io connection URL.

REST requests use:

```text
https://frontend-task-chatapp.onrender.com/api
```

while Socket.io connects to the root origin:

```text
https://frontend-task-chatapp.onrender.com
```

The implementation keeps these URLs separate.

Message history also supports pagination through the `before` cursor. The application uses this to load older messages when the user scrolls toward the top.

---

# Improvements With More Time

With additional time, I would consider adding:

* Message delivery/read indicators
* Typing indicators
* More advanced group management UI
* Better conversation search/filtering
* Optimistic message sending with retry support
* More comprehensive automated tests
* Improved accessibility testing
* More detailed error recovery for connection interruptions
* Better offline/reconnection handling

I would also add a broader test suite covering API failures, Socket.io reconnection, pagination edge cases, and simultaneous messages from multiple users.

---

# Project Structure

```text
.
├── app/
├── components/
│   ├── chat/
│   └── ...
├── hooks/
├── lib/
├── types/
├── public/
├── .env.local
├── package.json
├── tailwind.config.*
├── tsconfig.json
└── README.md
```

---

# Deployment

The application is deployed using Vercel.

Before deployment, make sure the required environment variables are configured in the Vercel project settings.

For production builds:

```bash
npm run build
```

After pushing changes to the configured GitHub branch, Vercel automatically creates a new deployment.

---
