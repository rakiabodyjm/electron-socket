import AppContext from '@renderer/context'
import { API_URL } from '@renderer/vars'
import { use, useCallback, useEffect, useState } from 'react'
import { Chat } from 'src/interfaces/chat'
import { User } from 'src/interfaces/user'
import { io, Socket } from 'socket.io-client'

export default function AppProvider({
  children
}: {
  children: React.ReactNode
}): React.JSX.Element {
  const [user, setUser] = useState<null | User>(null)
  const [users, setUsers] = useState<User[]>([])
  const [chats, setChats] = useState<Chat[]>([])
  const [channels, setChannels] = useState<string[]>([])
  const [channel, setChannel] = useState<null | string>('public')
  const [online, setOnline] = useState<boolean>(navigator.onLine)
  const [socket, setSocket] = useState<Socket | null>(null)
  const [onlineUsers, setOnlineUsers] = useState<User[]>([])

  const getUsers = useCallback(async (): Promise<User[]> => {
    const data = await fetch(`${API_URL}/users`).then((res) => res.json())
    setUsers(data)
    return data
  }, [setUsers])

  const getChats = useCallback(
    async (params?: { page?: number; limit?: number }): Promise<Chat[]> => {
      const query = new URLSearchParams()
      if (params?.page) {
        query.append('page', params.page.toString())
      }

      if (params?.limit) {
        query.append('limit', params.limit.toString())
      }

      const data = await fetch(`${API_URL}/chats?${query.toString()}`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      }).then((res) => res.json() as Promise<Chat[]>)

      setChats(
        (prev) =>
          [...data, ...prev]
            .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime())
            .filter((chat, index, self) => index === self.findIndex((c) => c.id === chat.id)) // remove duplicates
      )
      return data
    },
    [setChats]
  )

  const getChannels = useCallback(async (): Promise<string[]> => {
    const data = await fetch(`${API_URL}/channels`).then((res) => res.json())
    setChannels(data)
    return data
  }, [setChannels])

  const sendChat = useCallback(
    (chat: Omit<Chat, 'id' | 'created_at' | 'updated_at' | 'username'>): void => {
      if (socket && user) {
        console.log('Emitting chat', chat)
        socket.emit('createChat', chat)
      }
    },
    [user, socket]
  )

  const getOnlineUsers = useCallback(async (): Promise<User[]> => {
    const data = await fetch(`${API_URL}/users/online`).then((res) => res.json())
    setOnlineUsers(data)
    return data
  }, [setOnlineUsers])

  useEffect(() => {
    const socketUrl = `ws://${API_URL.split('://')[1]}`

    const socket = io(socketUrl, {
      transports: ['websocket']
    })

    setSocket(socket)
  }, [])

  // set current user
  useEffect(() => {
    const token = window.localStorage.getItem('_at')
    if (token) {
      fetch(`${API_URL}/user/profile`)
        .then((res) => res.json())
        .then((data) => setUser(data))
    }
  }, [])

  return (
    <AppContext
      value={{
        user,
        users,
        setUser,
        getUsers,
        chats,
        setChats,
        getChats,
        channels,
        setChannels,
        getChannels,
        channel,
        setChannel,
        online,
        socket,
        sendChat,
        onlineUsers,
        setOnlineUsers,
        getOnlineUsers
      }}
    >
      {children}
    </AppContext>
  )
}
