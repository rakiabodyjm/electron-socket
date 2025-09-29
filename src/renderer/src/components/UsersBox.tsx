import AppContext from '@renderer/context'
import { LogOut } from 'lucide-react'
import { useContext, useEffect, useState } from 'react'

export default function UsersBox(): React.JSX.Element {
  const { socket, onlineUsers, setOnlineUsers, getOnlineUsers, user, channel } =
    useContext(AppContext)

  useEffect(() => {
    getOnlineUsers()
    if (socket) {
      socket?.on('online', (users) => {
        setOnlineUsers(users)
      })

      socket?.on('offline', (users) => {
        setOnlineUsers(users)
      })
    }
  }, [socket, setOnlineUsers, getOnlineUsers])

  const [alreadyRan, setAlreadyRan] = useState(false)

  useEffect(() => {
    if (user && socket && !alreadyRan) {
      socket.emit('online', {
        ...user,
        channel: channel || 'public'
      })

      setAlreadyRan(true)
    }
  }, [socket, user, channel, alreadyRan])

  console.log({
    onlineUsers
  })

  return (
    <div className="h-full bg-stone-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-stone-700/50">
      {/* Header */}
      <div className="p-6 border-b border-stone-700/50 bg-gradient-to-r from-stone-800/80 to-stone-900/80 rounded-t-2xl">
        {/** Logout  */}
        <div className="flex justify-between gap-3 mt-4">
          <div className="flex items-center gap-3">
            <div className="w-3 h-3 bg-emerald-400 rounded-full shadow-lg animate-pulse"></div>
            <h1 className="text-xl font-bold text-white tracking-tight">Online</h1>
            <span className="px-3 py-1.5 text-xs font-medium bg-emerald-500/20 text-emerald-200 rounded-full border border-emerald-500/30">
              {onlineUsers.length} online
            </span>
          </div>
          <button className="bg-stone-800/60 hover:bg-stone-800/80 transition-all duration-300 p-2 rounded-xl border border-stone-700/30 hover:shadow-lg cursor-pointer">
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Users List */}
      <div className="p-6 flex-1 bg-gradient-to-b from-stone-900/20 to-stone-950/40">
        {onlineUsers.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-12">
            <div className="w-16 h-16 bg-gradient-to-br from-emerald-500/20 to-emerald-600/20 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/20 shadow-xl">
              <svg
                className="w-8 h-8 text-emerald-300"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-white mb-2 tracking-tight">No users online</h3>
            <p className="text-stone-400 text-sm leading-relaxed">
              Waiting for users to join the chat...
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-y-3">
            {onlineUsers.map((user, index) => (
              <div
                key={`users-box-${index}`}
                className="flex items-center gap-3 p-3 bg-stone-800/60 rounded-xl border border-stone-700/30 hover:bg-stone-800/80 transition-all duration-300 hover:scale-[1.02] hover:shadow-lg"
              >
                <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-emerald-600 rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg ring-2 ring-white/20">
                  {user.username.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="text-white font-semibold text-sm">{user.username}</div>
                  <div className="text-stone-400 text-xs">Active now</div>
                </div>
                <div className="w-2 h-2 bg-emerald-400 rounded-full shadow-sm"></div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
