# Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- Node.js 18+ ([Download](https://nodejs.org/))
- Docker & Docker Compose ([Download](https://www.docker.com/products/docker-desktop))
- Git

### Installation (First Time)

**On Windows:**
```cmd
setup.bat
```

**On macOS/Linux:**
```bash
chmod +x setup.sh
./setup.sh
```

**Or manually:**
```bash
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
```

### Running the Application

#### 1. Start Redis (Docker)
```bash
npm run docker:up
```

This starts a Redis container on port 6379. Verify it's running:
```bash
npm run docker:logs
```

#### 2. Start Development Servers
In a new terminal at the project root:
```bash
npm run dev
```

This will start:
- **Frontend**: http://localhost:3000
- **Backend**: http://localhost:3001

#### 3. Open Your Browser
Navigate to http://localhost:3000

### Testing Collaboration

1. **Open Multiple Tabs**: Open http://localhost:3000 in multiple browser tabs
2. **Go to Editor**: Click "Launch Editor" in each tab (or navigate directly to http://localhost:3000/editor)
3. **Start Typing**: Type in one tab - changes appear instantly in others
4. **View Cursors**: See cursor positions of other users in the right panel
5. **Check Users**: Active user list updates as users join/leave

## 📁 Project Structure

```
Automation/
├── frontend/          # Next.js 15 application
├── backend/           # Node.js + Socket.io server
├── docker-compose.yml # Redis configuration
├── package.json       # Root workspace
└── README.md         # Full documentation
```

## 🛠️ Available Commands

```bash
# Development
npm run dev           # Start both frontend and backend in dev mode
npm run build         # Build for production
npm start            # Start production servers

# Docker
npm run docker:up    # Start Redis
npm run docker:down  # Stop Redis
npm run docker:logs  # View Redis logs

# Workspace-specific (from root)
cd frontend && npm run dev      # Frontend dev server only
cd backend && npm run dev       # Backend dev server only

# Type checking
cd frontend && npm run type-check
cd backend && npm run type-check
```

## 🔧 Environment Variables

These are already configured in `.env.local` files:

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
LOG_LEVEL=info
```

Change these for different environments.

## 🐛 Troubleshooting

### Port Already in Use
```bash
# Kill process on port 3000
npx lsof -i :3000  # macOS/Linux
netstat -ano | findstr :3000  # Windows

# Kill process on port 3001
npx lsof -i :3001  # macOS/Linux
netstat -ano | findstr :3001  # Windows
```

### Redis Connection Error
```bash
# Check if Redis is running
docker ps | grep redis

# Restart Redis
npm run docker:down
npm run docker:up
```

### Module Not Found
```bash
# Clear and reinstall
rm -rf frontend/node_modules backend/node_modules node_modules
npm install
cd frontend && npm install && cd ..
cd backend && npm install && cd ..
```

### TypeScript Errors
Check your environment supports Node 18+:
```bash
node --version
npm --version
```

## 📚 Key Features

✅ **Real-time Collaborative Editing** - Multiple users edit simultaneously  
✅ **CRDT Powered** - Conflict-free synchronization with Yjs  
✅ **WebSocket Communication** - Instant updates via Socket.io  
✅ **User Presence** - See other users' cursors and identities  
✅ **Redis Integration** - Scalable message broker and cache  
✅ **Full TypeScript** - Type-safe development  
✅ **Production Ready** - Docker-ready for deployment  

## 🚀 Deployment

See [README.md](README.md) for deployment instructions to Vercel, AWS, GCP, or Azure.

## 📖 Documentation

- [Full README](README.md) - Complete architecture and API docs
- [Yjs Documentation](https://github.com/yjs/yjs) - CRDT library docs
- [Socket.io Docs](https://socket.io/docs/) - WebSocket library
- [Next.js Docs](https://nextjs.org/docs) - Frontend framework
- [Redis Docs](https://redis.io/docs/) - Cache and message broker

## ✨ Next Steps

1. **Explore the Code**: Check out `/frontend/src/components/CollaborativeEditor.tsx` for the main component
2. **Add Features**: Follow the "Adding New Features" section in README.md
3. **Deploy**: Containerize and deploy to your hosting platform
4. **Scale**: Use Redis pub/sub for multi-instance deployments

## 💡 Tips

- Use browser DevTools (F12) to inspect WebSocket messages
- Check backend console for connection logs
- Use `npm run docker:logs` to monitor Redis activity
- Open `/api/documents/:id` in browser to see document stats

## 🤝 Support

Issues? Check:
1. Redis is running: `npm run docker:logs`
2. Ports are free: `lsof -i :3000` and `lsof -i :3001`
3. All dependencies installed: `npm list --depth=0`
4. Terminal shows no errors during startup

---

Happy collaborating! 🎉
