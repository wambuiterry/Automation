'use client'

import { useState, useEffect } from 'react'
import CollaborativeEditor from '@/components/CollaborativeEditor'

export default function EditorPage() {
  const [documentId, setDocumentId] = useState<string>('')
  const [userId, setUserId] = useState<string>('')
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Generate or retrieve IDs
    const id = new URLSearchParams(typeof window !== 'undefined' ? window.location.search : '').get('id') || generateId()
    const uid = localStorage.getItem('userId') || generateId()
    
    if (!localStorage.getItem('userId')) {
      localStorage.setItem('userId', uid)
    }
    
    setDocumentId(id)
    setUserId(uid)
    setIsLoading(false)
  }, [])

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading editor...</p>
        </div>
      </div>
    )
  }

  return (
    <main className="h-screen flex flex-col bg-gray-50">
      <nav className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Collaborative Editor</h1>
            <p className="text-sm text-gray-600 mt-1">
              Document ID: <code className="bg-gray-100 px-2 py-1 rounded">{documentId}</code>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <span className="inline-flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-full">
              <span className="inline-block w-2 h-2 bg-green-600 rounded-full"></span>
              <span className="text-sm text-green-700">Connected</span>
            </span>
          </div>
        </div>
      </nav>

      <CollaborativeEditor documentId={documentId} userId={userId} />
    </main>
  )
}

function generateId(): string {
  return Math.random().toString(36).substring(2, 11)
}
