import { createContext, Dispatch, SetStateAction } from 'react'
import { Socket } from 'socket.io-client'
import { Chat } from 'src/interfaces/chat'
import { User } from 'src/interfaces/user'

const AppContext = createContext<{
  // user
  user: null | User
  users: User[]
  onlineUsers: User[]
  setUser: (user: User) => void
  getUsers: () => Promise<User[]>
  setOnlineUsers: ((users: User[]) => void) | Dispatch<SetStateAction<User[]>>
  getOnlineUsers: () => Promise<User[]>

  // chats
  chats: Chat[]
  setChats:
    | ((chats: Omit<Chat, 'id' | 'created_at' | 'updated_at'>[]) => void)
    | Dispatch<SetStateAction<Chat[]>>
  getChats: (options?: { page?: number; limit?: number }) => Promise<Chat[]>
  sendChat: (chat: Omit<Chat, 'id' | 'created_at' | 'updated_at' | 'username'>) => void
  // channels
  channels: string[]
  channel: null | string
  setChannels: (channels: string[]) => void
  getChannels: () => Promise<string[]>
  setChannel: (channel: string) => void

  // app
  online: boolean
  socket: null | Socket
}>({
  user: null,
  users: [],
  onlineUsers: [],
  setOnlineUsers: () => {
    return
  },
  getOnlineUsers: async () => {
    return []
  },
  setUser: () => {
    return
  },
  chats: [],
  setChats: () => {
    return
  },
  getUsers: async () => {
    return []
  },
  getChats: async () => {
    return []
  },
  channels: [],
  setChannels: () => {
    return
  },
  getChannels: async () => {
    return []
  },
  setChannel: () => {
    return
  },
  sendChat: () => {
    return
  },
  channel: null,
  online: false,
  socket: null
})

export default AppContext
