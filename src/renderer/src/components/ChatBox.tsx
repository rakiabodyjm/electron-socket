import AppContext from '@renderer/context'
import { Send } from 'lucide-react'
import { useContext, useState } from 'react'

export default function ChatBox(): React.JSX.Element {
  const [message, setMessage] = useState<string>('')

  const { sendChat, channel, user, socket } = useContext(AppContext)

  // Shared send message function
  const handleSendMessage = (): void => {
    if (message.trim() && sendChat && user?.id) {
      sendChat({
        message,
        channel: channel || 'public',
        user: user.id
      })
      setMessage('')
    }
  }

  // Handle keyboard shortcuts
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>): void => {
    if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          handleSendMessage()
        }}
        className="flex gap-4 bg-stone-900/95 backdrop-blur-xl rounded-2xl p-4 shadow-2xl border border-stone-700/50"
      >
        <div className="flex-1 relative">
          <textarea
            value={message}
            onChange={(e) => {
              setMessage(e.target.value)
              if (socket) {
                socket.emit('isTyping', { channel, message: e.target.value })
              }
            }}
            onKeyDown={handleKeyDown}
            rows={3}
            placeholder="Type your message here... (Ctrl+Enter to send)"
            className="w-full resize-none bg-stone-800/80 border border-stone-700/50 rounded-xl p-4 text-white placeholder-stone-400 focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all duration-300 text-sm leading-relaxed"
          />
          <div className="absolute bottom-3 right-3 text-xs text-stone-500">
            {message.length > 0 && `${message.length} characters`}
          </div>
        </div>
        <button
          type="submit"
          onClick={handleSendMessage}
          disabled={!message.trim()}
          className="shrink-0 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 disabled:from-stone-700 disabled:to-stone-800 disabled:cursor-not-allowed rounded-xl px-6 py-4 text-white font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-primary/50 transform hover:scale-105 active:scale-95 shadow-lg disabled:shadow-none flex items-center gap-2"
        >
          <Send size={20} className={message.trim() ? 'text-white' : 'text-stone-500'} />
          <span className="hidden sm:inline">Send</span>
        </button>
      </form>
    </div>
  )
}
