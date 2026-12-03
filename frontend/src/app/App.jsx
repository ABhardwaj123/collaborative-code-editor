import "./App.css"
import { Editor } from "@monaco-editor/react"

//monaco-binding connects monaco editor with a Yjs text object
import { MonacoBinding } from "y-monaco"
import { useRef, useMemo, useState, useEffect } from "react"

//Yjs uses CRDT(conflict free replicated data type): helps in merging simultaneous edits
import * as Y from "yjs"
import { SocketIOProvider } from "y-socket.io"

// useState -> Stores component state. Updating it triggers a re-render.

// useRef -> Stores a mutable reference that persists across renders
// without triggering a re-render when its value changes.

// useMemo -> Memoizes a calculated value and reuses it across renders
// until its dependencies change.

// useEffect -> Handles side effects such as API calls, subscriptions,
// event listeners and WebSocket connections. Runs after rendering.

//Monaco is VS code's editor
//socket.IO + y-socket.io – communicates changes between different users through a server.

function App() {

  const editorRef = useRef(null)

  //setUsername: function used to update that value
  //this is inside a function -> lazy initialization
  const [ username, setUsername ] = useState(() => {
    //search username in the URL
    return new URLSearchParams(window.location.search).get("username") || ""
  })

  //list of users currently collaborating
  const [ users, setUsers ] = useState([])

  //Y.Doc is central container for collaborative data

  //creating a collaborative document
  //[] in initialization means React stores the value of this component and reuses this across re-renders
  //one document is created and reused across renders
  const ydoc = useMemo(() => new Y.Doc(), [])

  //creating a text field inside the collaborative doc
  //[ydoc] is dependency array
  const yText = useMemo(() => ydoc.getText("monaco"), [ ydoc ])


  const handleMount = (editor) => {
    //setting current editor as our editor passed to the callback fxn
    editorRef.current = editor

    //creating the monaco binding between the monaco editor and Yjs
    //establishes two-way synchronization between monaco's editor model and Y.text
    //local edits update Y.text and remote Yjs updates are reflected in monaco editor
    new MonacoBinding(
      yText,
      //monaco maintains a model representing the contents of the editor
      editorRef.current.getModel(),

      //set for monaco editor instances associated with this binding
      new Set([ editorRef.current ]),
    )
  }

  //e is submit event
  //e.target is the form element
  const handleJoin = (e) => {
    //react to handle the behaviour and prevent the default behaviour
    //default behaviour
    e.preventDefault()
    setUsername(e.target.username.value)

    //this changes the current URL without reloading the page
    window.history.pushState({}, "", "?username=" + e.target.username.value)
  }

  useEffect(() => {

    console.log(username)

    if (username) {

      // '/' is the server endpoint. monaco is the room name used to group clients on same doc
      //autoConnect: true automatically establishes connection
      //connects local Yjs document to Socket.IO server
      //handles exchanging document updates and awareness info between clients connected to same room
      const provider = new SocketIOProvider("/", "monaco", ydoc, {
        autoConnect: true,
      })

      //awareness is used to share temporary info about users participating in a collaborative session
      //each state should have a user property
      provider.awareness.setLocalStateField("user", { username })

      //provider.awareness.getStates() -> returns a map of client ids
      const states = Array.from(provider.awareness.getStates().values())

      console.log(states)
      
      //keeping only the user field
      setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))

      //when new users come/disconnect , new users are added/removed on the display for each
      provider.awareness.on("change", () => {
        const states = Array.from(provider.awareness.getStates().values())
        setUsers(states.filter(state => state.user && state.user.username).map(state => state.user))
      })

      //used when user leaves the page
      function handleBeforeUnload() {
        //sets local awareness "user" field to null
        provider.awareness.setLocalStateField("user", null)
      }

      //beforeunload is the event which occurs when browser is about to unload the current document
      window.addEventListener("beforeunload", handleBeforeUnload)

      //react's cleanup function
      return () => {
        //disconnect from Socket.IO connection
        provider.disconnect()
        //removing the event listener
        window.removeEventListener("beforeunload", handleBeforeUnload)
      }
    }
  }, [
    username
  ])

  if (!username) {
    return (
      <main className="h-screen w-full bg-gray-950 flex gap-4 p-4 items-center justify-center" >
        <form
          onSubmit={handleJoin}
          className="flex flex-col gap-4">
          <input
            type="text"
            placeholder="Enter your username"
            className="p-2 rounded-lg bg-gray-800 text-white"
            name="username"
          />
          <button
            className="p-2 rounded-lg bg-amber-50 text-gray-950 font-bold"
          >
            Join
          </button>
        </form>
      </main>
    )
  }

  return (
    <main
      className="h-screen w-full bg-gray-950 flex gap-4 p-4"
    >
      <aside
        className="h-full w-1/4 bg-amber-50 rounded-lg "
      >
        <h2 className="text-2xl font-bold p-4 border-b border-gray-300">Users</h2>
        <ul className="p-4">
          {users.map((user, index) => (
            <li key={index} className="p-2 bg-gray-800 text-white rounded mb-2">
              {user.username}
            </li>
          ))}
        </ul>

      </aside>
      <section
        className="w-3/4 bg-neutral-800 rounded-lg overflow-hidden">
        <Editor
          height="100%"
          defaultLanguage="javascript"
          defaultValue="// some comment"
          theme="vs-dark"
          onMount={handleMount}
        />
      </section>

    </main>
  )
}

export default App