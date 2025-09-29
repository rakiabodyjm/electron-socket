import AppContext from '@renderer/context'
import { API_URL } from '@renderer/vars'
import { ArrowDown } from 'lucide-react'
import { Dispatch, Fragment, SetStateAction, useContext, useEffect, useRef, useState } from 'react'
import { Chat } from 'src/interfaces/chat'

export default function MessagesBox(): React.JSX.Element {
  const { chats, user, setChats, socket } = useContext(AppContext)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const messagesContainerRef = useRef<HTMLDivElement>(null)
  const getMoreMessageDivRef = useRef<HTMLDivElement>(null)
  const [isTyping, setIsTyping] = useState<boolean>(false)
  const [showScrollButton, setShowScrollButton] = useState<boolean>(false)

  const [{ page, limit }, setChatParams] = useState<{
    limit?: number
    page?: number
  }>({ limit: 10, page: 1 })

  // Auto-scroll to bottom function
  const scrollToBottom = (): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    fetch(`${API_URL}/chats?page=${page}&limit=${limit}`)
      .then((res) => res.json())
      .then((data) => {
        if (!data?.length) {
          setChatParams({ page: (page || 1) - 1, limit })
          return
        }
        ;(setChats as Dispatch<React.SetStateAction<Chat[]>>)(
          (prev) =>
            [...data, ...prev]
              .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
              .filter((chat, index, self) => index === self.findIndex((c) => c.id === chat.id)) // remove duplicates
        )
      })
  }, [page, limit, setChats])

  // Auto-scroll when chats update (only if already at bottom)
  useEffect(() => {
    if (messagesContainerRef.current) {
      const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current
      const isScrolledToBottom = scrollTop + clientHeight >= scrollHeight - 50 // 50px threshold for auto-scroll

      if (isScrolledToBottom) {
        scrollToBottom()
      }
    }
  }, [chats])

  // Add scroll event listener
  useEffect(() => {
    const container = messagesContainerRef.current
    if (container) {
      // Check if user is scrolled to bottom
      const checkScrollPosition = (): void => {
        if (messagesContainerRef.current) {
          const { scrollTop, scrollHeight, clientHeight } = messagesContainerRef.current
          const isScrolledToBottom = scrollTop + clientHeight >= scrollHeight - 10 // 10px threshold
          setShowScrollButton(!isScrolledToBottom)
        }
      }

      container.addEventListener('scroll', checkScrollPosition)
      // Initial check
      checkScrollPosition()

      return () => {
        container.removeEventListener('scroll', checkScrollPosition)
      }
    }

    return undefined
  }, [])

  const formatTime = (date: string): string => {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).format(new Date(date))
  }

  const getInitials = (name: string): string => {
    return name
      .split(' ')
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  const getAvatarColor = (name: string): string => {
    const colors = [
      'bg-blue-500',
      'bg-green-500',
      'bg-purple-500',
      'bg-pink-500',
      'bg-indigo-500',
      'bg-yellow-500',
      'bg-red-500',
      'bg-teal-500'
    ]
    let hash = 0
    for (let i = 0; i < name.length; i++) {
      hash = name.charCodeAt(i) + ((hash << 5) - hash)
    }
    return colors[Math.abs(hash) % colors.length]
  }

  // Check if message is from current user
  const isCurrentUser = (chat: Chat): boolean => {
    return user?.username === chat.username || user?.id === chat.user
  }

  useEffect(() => {
    const handleTyping = (data: { username: string; channel: string; message: string }): void => {
      setIsTyping(!!data.message)
      setTimeout(() => {
        setIsTyping(false)
      }, 3000)
    }

    const handleChatCreated = (data: Chat): void => {
      ;(setChats as Dispatch<SetStateAction<Chat[]>>)((prev: Chat[]) => [...prev, data])
    }

    if (socket) {
      socket.on('isTyping', handleTyping)
      socket.on('chatCreated', handleChatCreated)
    }
    return () => {
      if (socket) {
        socket.off('isTyping', handleTyping)
        socket.off('chatCreated', handleChatCreated)
      }
    }
  }, [setChats, socket])

  return (
    <div className="flex flex-col h-full max-h-full bg-stone-900/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-stone-700/50 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-stone-700/50 bg-gradient-to-r from-stone-800/80 to-stone-900/80 rounded-t-2xl flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-3 h-3 bg-emerald-400 rounded-full shadow-lg animate-pulse"></div>
          <h1 className="text-xl font-bold text-white tracking-tight">Messages</h1>
          <span className="px-3 py-1.5 text-xs font-medium bg-primary/20 text-primary-200 rounded-full border border-primary/30">
            {chats.length} messages
          </span>
        </div>
      </div>

      {/* Chat Messages */}
      <div
        ref={messagesContainerRef}
        className="flex-1 min-h-0 overflow-y-auto bg-gradient-to-b from-stone-900/20 to-stone-950/40
                      scrollbar-thin scrollbar-track-stone-800/50 scrollbar-thumb-stone-600/80
                      hover:scrollbar-thumb-stone-500/80 scrollbar-thumb-rounded-full scrollbar-track-rounded-full"
      >
        <div className="p-6 flex flex-col gap-y-4">
          <div ref={getMoreMessageDivRef} className="flex justify-center mb-6">
            <button
              onClick={() =>
                setChatParams((prev) => ({ ...prev, page: (prev.page || 1) + 1, limit: 10 }))
              }
              className="group relative overflow-hidden bg-gradient-to-r from-stone-800/80 to-stone-700/80 
                         hover:from-stone-700/90 hover:to-stone-600/90 text-white px-6 py-3 rounded-xl 
                         border border-stone-600/50 hover:border-stone-500/70 transition-all duration-300 
                         shadow-lg hover:shadow-xl hover:scale-105 backdrop-blur-sm"
            >
              <div
                className="absolute inset-0 bg-gradient-to-r from-primary/10 to-secondary/10 
                              opacity-0 group-hover:opacity-100 transition-opacity duration-300"
              ></div>
              <div className="relative flex items-center gap-2">
                <svg
                  className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M5 15l7-7 7 7"
                  />
                </svg>
                <span className="text-sm font-medium">Load More Messages</span>
              </div>
            </button>
          </div>

          {chats.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 bg-gradient-to-br from-primary/20 to-secondary/20 rounded-2xl flex items-center justify-center mb-6 border border-primary/20 shadow-2xl">
                <svg
                  className="w-10 h-10 text-primary-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-white mb-3 tracking-tight">No messages yet</h3>
              <p className="text-stone-400 max-w-sm leading-relaxed text-lg">
                Start a conversation by sending your first message to the team.
              </p>
            </div>
          ) : (
            <>
              {chats.map((chat) => {
                const isFromCurrentUser = isCurrentUser(chat)
                return (
                  <Fragment key={chat.id}>
                    <div
                      className={`flex items-start gap-4 group transition-all duration-300 ${
                        isFromCurrentUser ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      {/* Avatar */}
                      <div
                        className={`flex-shrink-0 w-12 h-12 ${
                          isFromCurrentUser ? 'bg-primary' : getAvatarColor(chat.username)
                        } rounded-xl flex items-center justify-center text-white text-sm font-bold shadow-lg ring-2 ring-white/20`}
                      >
                        {getInitials(chat.username)}
                      </div>

                      {/* Message Content */}
                      <div
                        className={`flex-1 min-w-0 max-w-[70%] ${isFromCurrentUser ? 'mr-4' : 'ml-0'}`}
                      >
                        <div
                          className={`flex items-baseline gap-3 mb-2 ${
                            isFromCurrentUser ? 'flex-row-reverse justify-start' : 'flex-row'
                          }`}
                        >
                          <small className="text-xs font-bold text-white/40 tracking-tight">
                            {isFromCurrentUser ? 'You' : chat.username}
                          </small>
                          <span className="text-xs text-stone-400 font-medium">
                            {formatTime(chat.created_at.toString())}
                          </span>
                        </div>
                        <div
                          className={`${isFromCurrentUser ? 'flex justify-end' : 'flex justify-start'}`}
                        >
                          <p
                            className={`text-sm text-white leading-relaxed p-2 rounded-2xl max-w-full break-words shadow-lg ${
                              isFromCurrentUser
                                ? 'bg-gradient-to-br from-primary to-primary/80 rounded-br-md'
                                : 'bg-stone-800/60 border border-stone-700/30 rounded-bl-md'
                            }`}
                          >
                            {chat.message}
                          </p>
                        </div>
                      </div>
                    </div>
                  </Fragment>
                )
              })}
            </>
          )}

          {/* Typing indicator */}
          {isTyping && (
            <div className="flex items-center gap-3 px-4 py-2">
              <div className="flex gap-1">
                <div className="w-1 h-1 bg-stone-400 rounded-full animate-bounce"></div>
                <div
                  className="w-1 h-1 bg-stone-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.1s' }}
                ></div>
                <div
                  className="w-1 h-1 bg-stone-400 rounded-full animate-bounce"
                  style={{ animationDelay: '0.2s' }}
                ></div>
              </div>
              <span className="text-xs text-stone-400">Someone is typing...</span>
            </div>
          )}

          {/* Auto-scroll anchor */}
          <div ref={messagesEndRef} />
        </div>

        {/* Scroll to bottom button */}
        {showScrollButton && (
          <button
            onClick={scrollToBottom}
            className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-stone-700/90 hover:bg-stone-700 text-white p-2 rounded-full shadow-lg transition-all duration-300 hover:scale-110 focus:outline-none focus:ring-2 focus:ring-primary/50 animate-in fade-in slide-in-from-bottom-2"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  )
}
