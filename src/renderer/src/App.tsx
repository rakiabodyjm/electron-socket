import UsersBox from '@renderer/components/UsersBox'
import ChatBox from '@renderer/components/ChatBox'
import MessagesBox from '@renderer/components/MesagesBox'

function App(): React.JSX.Element {
  return (
    <div className="w-full h-screen min-w-[720px] min-h-[480px] p-4 flex flex-col">
      <div className="grid grid-cols-12 gap-4 h-full min-h-0">
        <main className="col-span-9 flex flex-col gap-4 h-full min-h-0">
          <div className="flex-1 min-h-0">
            <MessagesBox />
          </div>
          <div className="flex-shrink-0">
            <ChatBox />
          </div>
        </main>
        <aside className="col-span-3 h-full">
          <UsersBox />
        </aside>
      </div>
    </div>
  )
}

export default App
