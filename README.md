# Collaborative Real-Time Editing Platform

A full-stack collaborative editing platform featuring real-time synchronization using modern web technologies.

## 🏗️ Architecture

### Frontend
- **Next.js 15** with Server Components for optimal performance
- **React 18** for interactive UI components
- **TypeScript** for type safety
- **Socket.io-client** for real-time WebSocket communication
- **Yjs** for CRDT-based state management
- **TailwindCSS** for styling

### Backend
- **Node.js** with Express/Fastify
- **Socket.io** for WebSocket management
- **TypeScript** for type safety
- **Redis** for message brokering and caching
- **Yjs** for CRDT sync protocol

### Infrastructure
- **Redis** (Docker) for state synchronization across server instances
- **Docker Compose** for easy local development setup

## 📋 Technology Stack

| Layer | Technology | Purpose |
|-------|------------|---------|
| Frontend | Next.js 15 | Server Components, SSR, Performance |
| Styling | TailwindCSS | Utility-first CSS |
| Real-time | Socket.io | WebSocket Communication |
| State | Yjs | Conflict-free Replicated Data Types |
| Backend | Express/Fastify | REST API & WebSocket Server |
| Cache/Broker | Redis | Message synchronization |
| Languages | TypeScript | Type-safe development |

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ 
- npm 9+
- Docker & Docker Compose

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Start Redis (Docker):**
```bash
npm run docker:up
```

3. **Start development servers:**
```bash
npm run dev
```

This will start both frontend (http://localhost:3000) and backend (http://localhost:3001) in development mode.

### Environment Variables

Create `.env.local` files in `frontend/` and `backend/` directories:

**frontend/.env.local:**
```
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

**backend/.env.local:**
```
PORT=3001
REDIS_URL=redis://localhost:6379
NODE_ENV=development
```

## 📁 Project Structure

```
.
├── frontend/                 # Next.js 15 application
│   ├── app/                 # App router (Server Components)
│   ├── components/          # React components
│   ├── lib/                 # Utilities and helpers
│   ├── public/              # Static assets
│   └── package.json
├── backend/                 # Node.js backend
│   ├── src/
│   │   ├── server.ts        # Socket.io server setup
│   │   ├── routes/          # API routes
│   │   ├── handlers/        # WebSocket handlers
│   │   └── utils/           # Utilities
│   └── package.json
├── docker-compose.yml       # Redis and services configuration
├── package.json            # Root workspace configuration
└── tsconfig.json           # TypeScript base config
```

## 🛠️ Development

### Available Commands

```bash
# Development (both frontend and backend)
npm run dev

# Build for production
npm run build

# Start production servers
npm start

# Docker commands
npm run docker:up      # Start Redis
npm run docker:down    # Stop Redis
npm run docker:logs    # View Redis logs
```

### Frontend Development
```bash
cd frontend
npm run dev              # Start dev server on :3000
npm run build           # Build for production
npm run lint            # Run ESLint
```

### Backend Development
```bash
cd backend
npm run dev             # Start dev server on :3001
npm run build          # Build TypeScript
npm start              # Run compiled code
```

## 🔄 Features

### Real-time Collaborative Editing
- Multiple users can edit the same document simultaneously
- CRDT (Yjs) ensures conflict-free synchronization
- Changes sync instantly across all connected clients
- No merge conflicts - automatic conflict resolution

### State Management
- **Yjs** for state management using CRDTs
- Supports multiple data types: Text, Array, Map, XML
- Automatic state recovery on reconnection
- Redis for distributed state synchronization

### WebSocket Communication
- Socket.io for bidirectional communication
- Automatic reconnection handling
- Efficient binary protocol
- Room-based collaboration (multiple documents)

## 🔌 Socket.io Events

### Client → Server
- `join-document` - Join a collaborative document
- `sync-step0` - Initial sync step
- `update` - Send document updates
- `cursor-move` - Update cursor position
- `leave-document` - Leave document

### Server → Client
- `sync-step1` - Sync response
- `doc-update` - Receive document updates
- `cursor-update` - Receive cursor updates
- `user-joined` - Notify user joined
- `user-left` - Notify user left

## 📊 Redis Usage

Redis serves two main purposes:
1. **Message Broker** - Sync updates between multiple backend instances
2. **Cache** - Store document snapshots and user state

Redis URLs and configurations can be found in `backend/.env.local`

## 🐛 Troubleshooting

### Redis Connection Issues
```bash
# Check if Redis is running
docker ps | grep redis

# View Redis logs
npm run docker:logs

# Restart Redis
npm run docker:down
npm run docker:up
```

### WebSocket Connection Issues
- Check backend is running on port 3001
- Verify `NEXT_PUBLIC_WS_URL` in frontend environment
- Check browser console for connection errors

### TypeScript Errors
```bash
# Check for type errors in frontend
cd frontend && npm run type-check

# Check for type errors in backend  
cd backend && npm run type-check
```

## 📚 Documentation

- [Yjs Documentation](https://github.com/yjs/yjs)
- [Socket.io Documentation](https://socket.io/docs/)
- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Redis Documentation](https://redis.io/documentation)

## 🚢 Deployment

### Production Build
```bash
npm run build
npm start
```

### Docker Deployment
Update `docker-compose.yml` to include frontend and backend services for full containerization.

## 📝 License

MIT

## 🤝 Contributing

Contributions welcome! Please ensure TypeScript types are correctly defined and all tests pass.

---

**Last Updated:** 2026-05-19
