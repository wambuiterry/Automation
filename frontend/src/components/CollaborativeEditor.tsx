'use client'

import { useEffect, useRef, useState } from 'react'
import * as Y from 'yjs'
import { io, Socket } from 'socket.io-client'

interface User {
  id: string
  name: string
  color: string
  cursor: { line: number; column: number }
}

export default function CollaborativeEditor({
  documentId,
  userId,
}: {
  documentId: string
  userId: string
}) {
  const editorRef = useRef<HTMLTextAreaElement>(null)
  const [content, setContent] = useState('')
  const [users, setUsers] = useState<Map<string, User>>(new Map())
  const [isConnected, setIsConnected] = useState(false)
  const [connectionStatus, setConnectionStatus] = useState('Connecting...')
  
  const yDocRef = useRef<Y.Doc | null>(null)
  const yTextRef = useRef<Y.Text | null>(null)
  const socketRef = useRef<Socket | null>(null)
  const syncStepRef = useRef(0)

  useEffect(() => {
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
    
    // Initialize Yjs
    const ydoc = new Y.Doc()
    const ytext = ydoc.getText('shared-text')
    yDocRef.current = ydoc
    yTextRef.current = ytext

    // Initialize Socket.io
    const socket = io(wsUrl, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    })

    socketRef.current = socket

    // Socket.io event handlers
    socket.on('connect', () => {
      setIsConnected(true)
      setConnectionStatus('Connected')
      socket.emit('join-document', {
        documentId,
        userId,
        userName: `User-${userId.substring(0, 4)}`,
      })
    })

    socket.on('sync-step1', (data: any) => {
      try {
        const update = new Uint8Array(data)
        Y.applyUpdate(ydoc, update)
      } catch (error) {
        console.error('Error applying Y.js update:', error)
      }
    })

    socket.on('doc-update', (data: any) => {
      try {
        const update = new Uint8Array(data)
        Y.applyUpdate(ydoc, update)
      } catch (error) {
        console.error('Error applying document update:', error)
      }
    })

    socket.on('user-joined', (user: User) => {
      setUsers((prev) => new Map(prev).set(user.id, user))
    })

    socket.on('user-left', (userId: string) => {
      setUsers((prev) => {
        const newMap = new Map(prev)
        newMap.delete(userId)
        return newMap
      })
    })

    socket.on('cursor-update', (data: { userId: string; cursor: User['cursor'] }) => {
      setUsers((prev) => {
        const newMap = new Map(prev)
        const user = newMap.get(data.userId)
        if (user) {
          user.cursor = data.cursor
        }
        return newMap
      })
    })

    socket.on('disconnect', () => {
      setIsConnected(false)
      setConnectionStatus('Disconnected')
    })

    socket.on('connect_error', (error: any) => {
      console.error('Connection error:', error)
      setConnectionStatus('Connection Error')
    })

    // Yjs observer for local changes
    const yTextObserver = (event: Y.YTextEvent) => {
      const newContent = ytext.toString()
      setContent(newContent)

      // Send update to server
      if (socket.connected) {
        const update = Y.encodeStateAsUpdate(ydoc)
        socket.emit('update', Array.from(update))
      }
    }

    ytext.observe(yTextObserver)

    // Request initial sync
    if (socket.connected) {
      socket.emit('sync-step0', { documentId })
    }

    return () => {
      ytext.unobserve(yTextObserver)
      socket.disconnect()
      ydoc.destroy()
    }
  }, [documentId, userId])

  const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const newContent = e.target.value
    const cursorPos = e.target.selectionStart

    if (yTextRef.current && editorRef.current) {
      const delta = calculateDelta(content, newContent)
      
      if (delta.type === 'insert') {
        yTextRef.current.insert(delta.pos, delta.text)
      } else if (delta.type === 'delete') {
        yTextRef.current.delete(delta.pos, delta.length)
      }

      // Emit cursor position
      if (socketRef.current) {
        const lineNum = newContent.substring(0, cursorPos).split('\n').length - 1
        const colNum = cursorPos - newContent.lastIndexOf('\n', cursorPos - 1) - 1
        socketRef.current.emit('cursor-move', {
          userId,
          cursor: { line: lineNum, column: colNum },
        })
      }
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden">
      {/* Main Editor */}
      <div className="flex-1 flex flex-col">
        <div className="flex-1 p-6 overflow-hidden">
          <div className="bg-white rounded-lg shadow-lg h-full flex flex-col border border-gray-200">
            <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
              <p className="text-sm font-medium text-gray-700">
                Status: <span className="text-green-600">{connectionStatus}</span>
              </p>
            </div>
            <textarea
              ref={editorRef}
              value={content}
              onChange={handleContentChange}
              placeholder="Start typing to collaborate..."
              className="flex-1 p-4 font-mono text-sm resize-none focus:outline-none"
              spellCheck="false"
            />
          </div>
        </div>
      </div>

      {/* Users Panel */}
      <div className="w-64 bg-white border-l border-gray-200 overflow-hidden flex flex-col">
        <div className="bg-gray-50 border-b border-gray-200 px-4 py-3">
          <h3 className="text-sm font-bold text-gray-900">
            Active Users ({users.size})
          </h3>
        </div>
        <div className="flex-1 overflow-y-auto p-4">
          {users.size === 0 ? (
            <p className="text-sm text-gray-500">No other users connected</p>
          ) : (
            <ul className="space-y-3">
              {Array.from(users.values()).map((user) => (
                <li
                  key={user.id}
                  className="p-3 rounded-lg bg-gray-50 border border-gray-200"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: user.color }}
                    ></div>
                    <span className="text-sm font-medium text-gray-900">
                      {user.name}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">
                    Ln {user.cursor.line + 1}, Col {user.cursor.column + 1}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <p className="text-xs text-gray-600">
            Your ID: <code className="bg-white px-2 py-1 rounded text-gray-900">{userId.substring(0, 8)}</code>
          </p>
        </div>
      </div>
    </div>
  )
}

interface Delta {
  type: 'insert' | 'delete'
  pos: number
  text?: string
  length?: number
}

function calculateDelta(oldContent: string, newContent: string): Delta {
  // Simple delta calculation - can be optimized
  if (newContent.length > oldContent.length) {
    const diff = newContent.length - oldContent.length
    for (let i = 0; i < oldContent.length; i++) {
      if (oldContent[i] !== newContent[i]) {
        return {
          type: 'insert',
          pos: i,
          text: newContent.substring(i, i + diff),
        }
      }
    }
    return {
      type: 'insert',
      pos: oldContent.length,
      text: newContent.substring(oldContent.length),
    }
  } else if (newContent.length < oldContent.length) {
    const diff = oldContent.length - newContent.length
    for (let i = 0; i < newContent.length; i++) {
      if (oldContent[i] !== newContent[i]) {
        return {
          type: 'delete',
          pos: i,
          length: diff,
        }
      }
    }
    return {
      type: 'delete',
      pos: newContent.length,
      length: diff,
    }
  }
  return { type: 'insert', pos: 0, text: '' }
}
