# Copilot Instructions for Collaborative Editing Platform

This document provides guidance for working with the collaborative real-time editing platform.

## Project Overview

**Full-Stack Collaborative Real-Time Editing Platform** built with modern web technologies:
- **Frontend**: Next.js 15 with Server Components, React 18, TypeScript, Socket.io-client, Yjs
- **Backend**: Node.js with Express, Socket.io, TypeScript, Redis
- **Infrastructure**: Docker (Redis), Monorepo structure with npm workspaces

## Architecture

### Technology Stack

| Component | Technology | Purpose |
|-----------|-----------|---------|
| Frontend Framework | Next.js 15 | Server Components, optimal performance |
| UI Library | React 18 | Interactive components |
| Real-time Communication | Socket.io | WebSocket management |
| State Management | Yjs | CRDT for conflict-free synchronization |
| Styling | TailwindCSS | Utility-first CSS framework |
| Backend Framework | Express | HTTP server and API |
| Language | TypeScript | Type-safe development |
| Cache/Message Broker | Redis | Data synchronization |
| Containerization | Docker | Infrastructure automation |

## Project Structure

```
.
├── frontend/                          # Next.js 15 Frontend
│   ├── src/
│   │   ├── app/                      # Next.js app router (Server Components)
│   │   │   ├── page.tsx              # Home page
│   │   │   ├── layout.tsx            # Root layout
│   │   │   └── editor/
│   │   │       └── page.tsx          # Editor page
│   │   ├── components/
│   │   │   └── CollaborativeEditor.tsx  # Main editor component
│   │   └── lib/                      # Utilities
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   └── .env.local
│
├── backend/                           # Node.js Backend
│   ├── src/
│   │   ├── server.ts                 # Main server file
│   │   ├── handlers/
│   │   │   └── socketHandlers.ts     # WebSocket event handlers
│   │   └── utils/
│   │       └── documentManager.ts    # Document and user management
│   ├── package.json
│   ├── tsconfig.json
│   └── .env.local
│
├── docker-compose.yml                 # Redis configuration
├── package.json                       # Root monorepo configuration
├── tsconfig.json                      # Base TypeScript config
├── .gitignore
└── README.md
```

## Key Features

### 1. Real-Time Collaborative Editing
- Multiple users edit the same document simultaneously
- Yjs CRDT ensures conflict-free synchronization
- Changes sync instantly across all connected clients
- Automatic conflict resolution without manual merging

### 2. WebSocket Communication
- Socket.io for bidirectional communication
- Automatic reconnection with exponential backoff
- Efficient binary protocol
- Room-based collaboration (multiple documents)

### 3. State Management with Yjs
- **Y.Doc**: Root document container
- **Y.Text**: Shared text with CRDT semantics
- **Y.Array**: Shared arrays
- **Y.Map**: Shared maps/objects
- Automatic state recovery on reconnection

### 4. Redis Integration
- **Message Broker**: Sync updates between server instances
- **Cache**: Store document snapshots and user state
- **TTL Management**: Automatic cleanup of old data

### 5. User Presence
- Real-time cursor tracking for each user
- User color coding for visual distinction
- Active user list with cursor positions
- User join/leave notifications

## Socket.io Events Reference

### Client → Server Events

```typescript
// Join a collaborative document
socket.emit('join-document', {
  documentId: 'unique-doc-id',
  userId: 'user-id',
  userName: 'User Name'
})

// Send document updates
socket.emit('update', uint8ArrayUpdate)

// Update cursor position
socket.emit('cursor-move', {
  userId: 'user-id',
  cursor: { line: 0, column: 0 }
})

// Request initial sync
socket.emit('sync-step0', { documentId: 'unique-doc-id' })

// Leave document
socket.emit('leave-document')
```

### Server → Client Events

```typescript
// Initial state synchronization
socket.on('sync-step1', (uint8ArrayState) => {})

// Receive document updates
socket.on('doc-update', (uint8ArrayUpdate) => {})

// User joined document
socket.on('user-joined', (user: User) => {})

// User left document
socket.on('user-left', (userId: string) => {})

// Cursor position update
socket.on('cursor-update', (data: { userId: string; cursor: { line, column } }) => {})

// List of active users
socket.on('users', (users: User[]) => {})
```

## Development Workflow

### Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Start Redis (Docker)**
   ```bash
   npm run docker:up
   ```

3. **Development Mode**
   ```bash
   npm run dev
   ```

   This starts:
   - Frontend: http://localhost:3000
   - Backend: http://localhost:3001

### Environment Variables

**frontend/.env.local:**
```env
NEXT_PUBLIC_API_URL=http://localhost:3001
NEXT_PUBLIC_WS_URL=ws://localhost:3001
```

**backend/.env.local:**
```env
PORT=3001
REDIS_URL=redis://localhost:6379
NODE_ENV=development
LOG_LEVEL=info
```

### Build for Production

```bash
npm run build
npm start
```

### Docker Commands

```bash
npm run docker:up      # Start Redis
npm run docker:down    # Stop Redis  
npm run docker:logs    # View logs
```

## Key Components

### Frontend: CollaborativeEditor Component

Located in `frontend/src/components/CollaborativeEditor.tsx`

**Features:**
- Real-time text editing with Yjs
- User presence tracking
- Cursor position broadcasting
- Connection status indicator
- Active users panel

**Props:**
- `documentId: string` - Unique document identifier
- `userId: string` - Current user ID

### Backend: DocumentManager

Located in `backend/src/utils/documentManager.ts`

**Responsibilities:**
- Document lifecycle management
- User presence management
- State synchronization
- Redis caching

**Key Methods:**
- `getOrCreateDocument(id)` - Get or create document
- `addUserToDocument(docId, userId, userName)` - Add user to document
- `applyUpdate(docId, update)` - Apply Yjs update
- `getDocumentStats(docId)` - Get document statistics

### Backend: Socket Handlers

Located in `backend/src/handlers/socketHandlers.ts`

**Handles:**
- Document joining/leaving
- Update synchronization
- Cursor tracking
- User presence
- Connection lifecycle

## Troubleshooting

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
- Verify backend running on port 3001
- Check `NEXT_PUBLIC_WS_URL` in frontend env
- Inspect browser console for errors
- Check backend logs for connection issues

### Type Errors
```bash
# Frontend
cd frontend && npm run type-check

# Backend
cd backend && npm run type-check
```

### Build Issues
```bash
# Clear dependencies and reinstall
rm -rf node_modules
npm install

# Clear build outputs
rm -rf frontend/dist frontend/.next backend/dist

# Rebuild
npm run build
```

## Performance Optimization

### Frontend
- **Server Components**: Use Next.js Server Components for non-interactive content
- **Code Splitting**: Lazy load editor component
- **Memoization**: Use React.memo for user list items
- **Yjs Optimization**: Use Y.Array/Y.Map instead of Y.Text for structured data

### Backend
- **Redis Caching**: Cache document snapshots to reduce memory
- **Update Batching**: Batch multiple updates before broadcasting
- **Connection Pooling**: Redis uses connection pooling by default
- **Load Balancing**: Use Redis pub/sub for multi-instance deployments

## Adding New Features

### Add New Document Type

1. Extend `documentManager.ts` with new Y.* type handling
2. Add Socket.io event handlers in `socketHandlers.ts`
3. Update frontend component to handle new type
4. Add type definitions in both frontend and backend

### Add Authentication

1. Create auth middleware in `backend/src/middleware/`
2. Validate token in Socket.io connection
3. Add auth headers to frontend Socket.io client
4. Store user info in socket data

### Add Real-Time Comments

1. Create Y.Array for comments in DocumentManager
2. Add Socket.io handlers for comment events
3. Create comment UI component in frontend
4. Add comment display in CollaborativeEditor

## Testing

### Manual Testing
1. Open multiple browser windows
2. Join same document from different windows
3. Edit in one window, verify changes in others
4. Check cursor positions update in real-time
5. Close connection and verify reconnection

### Load Testing
```bash
# Use Apache Bench or Artillery
# Example: ab -n 1000 -c 100 http://localhost:3001/health
```

## Deployment

### Vercel (Frontend)
```bash
cd frontend
npm install -g vercel
vercel
```

### AWS/GCP/Azure (Backend)
- Containerize with Docker
- Set up Redis instance
- Deploy backend service
- Configure environment variables
- Set up reverse proxy/load balancer

### Docker Deployment Example
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY . .
RUN npm install && npm run build
EXPOSE 3001
CMD ["npm", "start"]
```

## Resources

- [Yjs Documentation](https://github.com/yjs/yjs)
- [Socket.io Documentation](https://socket.io/docs/)
- [Next.js 15 Documentation](https://nextjs.org/docs)
- [Redis Documentation](https://redis.io/documentation)
- [CRDT Research](https://crdt.tech/)

## Support & Maintenance

- Check logs: `npm run docker:logs`
- Monitor Redis: Use Redis CLI or UI tools
- Update dependencies: `npm update`
- Security updates: `npm audit fix`

---

**Last Updated:** 2026-05-19
**Version:** 1.0.0
