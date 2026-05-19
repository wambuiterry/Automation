# Architecture Overview

## System Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT APPLICATIONS                       │
│                 (Multiple browser instances)                     │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ HTTP + WebSocket (Socket.io)
                 │
┌────────────────▼────────────────────────────────────────────────┐
│                   FRONTEND (Next.js 15)                         │
├─────────────────────────────────────────────────────────────────┤
│  • Server Components for performance                             │
│  • CollaborativeEditor Component                                │
│  • Real-time UI updates with Yjs                                │
│  • User presence and cursor tracking                            │
│  • TailwindCSS styling                                          │
└────────────────┬────────────────────────────────────────────────┘
                 │
                 │ WebSocket (port 3001)
                 │
┌────────────────▼────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express)                        │
├─────────────────────────────────────────────────────────────────┤
│  • Socket.io Server                                             │
│  • DocumentManager (Yjs state management)                       │
│  • Socket Event Handlers                                        │
│  • REST API endpoints                                           │
└─────────────────────┬──────────────────────────────────────────┘
                      │
        ┌─────────────┴──────────────┐
        │                            │
        ▼                            ▼
    ┌─────────────┐         ┌──────────────┐
    │   Redis    │         │  Yjs Docs   │
    ├─────────────┤         ├──────────────┤
    │• Cache     │         │• CRDT       │
    │• Pub/Sub   │         │• Conflict   │
    │• Sessions  │         │  Resolution │
    └─────────────┘         └──────────────┘
```

## Data Flow

### 1. User Joins Document

```
Client                    Socket.io Server              DocumentManager         Redis
  │                              │                           │                  │
  ├──join-document───────────────>│                           │                  │
  │                              │──create/get document─────>│                  │
  │                              │                           │                  │
  │                              │<──add user────────────────│                  │
  │                              │                           │────cache───────>│
  │<──sync-step1 (state)─────────│                           │                  │
  │                              │                           │                  │
  │<──user-joined────────────────│                           │                  │
  │<──users (list)────────────────│                           │                  │
  │                              │                           │                  │
```

### 2. Document Update

```
Client A              Socket.io Server            DocumentManager           Client B
  │                          │                         │                      │
  ├──update (Yjs binary)────>│                         │                      │
  │                          │──apply update────────>│                      │
  │                          │                         │────cache───────┐     │
  │                          │──doc-update────────────────────────────────>│
  │                          │                         │                │    │
  │                          │──doc-update─────────────────────────────────>│
  │                          │                         │                │    │
```

### 3. Cursor Movement

```
Client A              Socket.io Server            DocumentManager           Client B
  │                          │                         │                      │
  ├─cursor-move────────────>│                         │                      │
  │                          │──update cursor───────>│                      │
  │                          │                         │                      │
  │                          │──cursor-update─────────────────────────────────>│
  │                          │──cursor-update─────────────────────────────────>│
  │                          │                         │                      │
```

## Technology Interaction

### Frontend Stack
```
Next.js 15 (SSR)
    ├── React 18 (UI)
    │   └── CollaborativeEditor Component
    ├── Socket.io-client (WebSocket)
    ├── Yjs (CRDT State)
    └── TailwindCSS (Styling)
```

### Backend Stack
```
Node.js
    ├── Express (HTTP Server)
    ├── Socket.io (WebSocket)
    ├── Yjs (CRDT Protocol)
    ├── DocumentManager (State)
    └── Redis Client (Caching)
```

### CRDT (Yjs) Workflow
```
1. Each client has a Y.Doc with Y.Text for document content
2. Local changes create Yjs updates (Uint8Array)
3. Updates sent via Socket.io to server
4. Server applies updates to its Y.Doc copy
5. Updates broadcasted to all other clients
6. Automatic conflict resolution via CRDT algorithm
7. All clients converge to same state
```

## Real-time Synchronization Process

1. **Client A types character 'X' at position 5**
   - Yjs detects local change
   - Generates update: `{type: 'insert', pos: 5, char: 'X'}`
   - Encodes update to Uint8Array
   - Sends to server via Socket.io

2. **Server receives update**
   - Decodes Uint8Array
   - Applies to server Y.Doc
   - Stores to Redis cache
   - Broadcasts to all clients except sender

3. **All other clients receive update**
   - Decode Uint8Array
   - Apply to local Y.Doc
   - UI automatically updates via observer
   - Render new content

4. **Conflict handling (Client A & B type simultaneously)**
   - CRDT ensures both edits preserved
   - Content includes both characters
   - No manual conflict resolution needed
   - All clients end up with identical content

## Scalability Architecture

For multiple server instances:

```
┌──────────────────────────────────────────────────┐
│          Load Balancer / API Gateway             │
└────────────┬───────────────────┬────────────────┘
             │                   │
       ┌─────▼────┐      ┌──────▼──────┐
       │ Backend  │      │  Backend   │
       │ Instance 1       │ Instance 2 │
       └─────┬────┘      └──────┬──────┘
             │                   │
             └───────┬───────────┘
                     │
            ┌────────▼────────┐
            │  Redis Pub/Sub  │
            │   (Message     │
            │    Broker)      │
            └─────────────────┘
```

Using Redis Pub/Sub:
- Instance 1 applies update → publishes to channel
- Instance 2 subscribes → receives and applies
- Keeps all instances in sync
- Supports horizontal scaling

## Performance Optimizations

### Frontend
- Server Components for non-interactive content
- Lazy loading of editor component
- React.memo for list items
- Batch updates for smoother UI

### Backend  
- Redis caching for fast document snapshots
- Update batching before broadcast
- Connection pooling with Redis
- Efficient binary protocol (Uint8Array)

### Network
- WebSocket over HTTP (persistent connection)
- Binary data encoding (smaller payload)
- Room-based message filtering (less broadcast)
- Automatic reconnection handling

## Security Considerations

Future improvements:
1. **Authentication** - JWT token validation
2. **Authorization** - Document-level permissions
3. **Encryption** - TLS for WebSocket (WSS)
4. **Rate Limiting** - Socket.io rate limiters
5. **Input Validation** - Sanitize document content
6. **RBAC** - Role-based access control

## Database Storage (Optional)

For persistence, add:
```
DocumentManager
    ├── Redis (Cache)
    └── MongoDB/PostgreSQL
        ├── Document versions
        ├── Edit history
        ├── User sessions
        └── Permissions
```

Store Yjs state snapshots periodically to database for recovery and audit trail.

---

See [README.md](README.md) and [QUICKSTART.md](QUICKSTART.md) for more details.
