import Link from 'next/link'

export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <h1 className="text-2xl font-bold text-gray-900">Collaborative Editor</h1>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">
            Welcome to Real-Time Collaborative Editing
          </h2>
          <p className="text-gray-600 mb-8 text-lg">
            Experience seamless, real-time collaboration powered by Yjs CRDT technology.
            Multiple users can edit documents simultaneously without conflicts.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div className="bg-blue-50 p-6 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">🚀 Real-Time Sync</h3>
              <p className="text-blue-700 text-sm">
                Changes sync instantly across all connected clients
              </p>
            </div>
            <div className="bg-green-50 p-6 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">🔄 CRDT Powered</h3>
              <p className="text-green-700 text-sm">
                Conflict-free replicated data types ensure consistency
              </p>
            </div>
            <div className="bg-purple-50 p-6 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">👥 Multi-User</h3>
              <p className="text-purple-700 text-sm">
                Collaborate with multiple users simultaneously
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <Link
              href="/editor"
              className="bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-8 rounded-lg transition"
            >
              Launch Editor
            </Link>
            <a
              href="#documentation"
              className="bg-gray-200 hover:bg-gray-300 text-gray-900 font-semibold py-3 px-8 rounded-lg transition"
            >
              View Docs
            </a>
          </div>

          <div className="mt-12 pt-8 border-t border-gray-200">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Tech Stack</h3>
            <ul className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
              <li>✓ Next.js 15 (Server Components)</li>
              <li>✓ Socket.io (WebSockets)</li>
              <li>✓ Yjs (CRDT)</li>
              <li>✓ Node.js Backend</li>
              <li>✓ Redis (Message Broker)</li>
              <li>✓ TypeScript</li>
              <li>✓ TailwindCSS</li>
              <li>✓ Docker</li>
            </ul>
          </div>
        </div>
      </div>
    </main>
  )
}
