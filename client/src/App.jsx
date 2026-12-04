import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import "./App.css";

const socket = io("http://localhost:5000");

function App() {
  const [username, setUsername] = useState("");
  const [joined, setJoined] = useState(false);

  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [users, setUsers] = useState([]);

  useEffect(() => {
    socket.on("receive_message", (data) => {
      setMessages((previous) => [
        ...previous,
        {
          type: "message",
          username: data.username,
          message: data.message,
          time: data.time,
        },
      ]);
    });

    socket.on("user_joined", (data) => {
      setMessages((previous) => [
        ...previous,
        {
          type: "notification",
          message: `${data.username} joined the chat`,
        },
      ]);
    });

    socket.on("user_left", (data) => {
      setMessages((previous) => [
        ...previous,
        {
          type: "notification",
          message: `${data.username} left the chat`,
        },
      ]);
    });

    socket.on("user_list", (userList) => {
      setUsers(userList);
    });

    return () => {
      socket.off("receive_message");
      socket.off("user_joined");
      socket.off("user_left");
      socket.off("user_list");
    };
  }, []);

  const joinChat = () => {
    if (!username.trim()) return;

    const cleanUsername = username.trim();

    socket.emit("join_chat", cleanUsername);
    setUsername(cleanUsername);
    setJoined(true);
  };

  const sendMessage = () => {
    if (!message.trim()) return;

    const messageData = {
      username,
      message: message.trim(),
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    socket.emit("send_message", messageData);
    setMessage("");
  };

  const handleMessageKeyPress = (event) => {
    if (event.key === "Enter") {
      sendMessage();
    }
  };

  const handleUsernameKeyPress = (event) => {
    if (event.key === "Enter") {
      joinChat();
    }
  };

  const changeUser = () => {
    socket.disconnect();
    window.location.reload();
  };

  const getInitials = (name) => {
    if (!name) return "?";

    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .substring(0, 2)
      .toUpperCase();
  };

  /* =====================================================
     LANDING PAGE
  ===================================================== */

  if (!joined) {
    return (
      <div className="landing-page">

        {/* Background decoration */}
        <div className="background-circle circle-one"></div>
        <div className="background-circle circle-two"></div>

        <div className="landing-container">

          {/* LEFT SIDE */}

          <section className="hero-section">

            <div className="hero-brand">
              <div className="hero-logo">💬</div>

              <div>
                <strong>ChatSpace</strong>
                <span>REAL-TIME COMMUNICATION</span>
              </div>
            </div>

            <div className="hero-content">

              <div className="live-badge">
                <span></span>
                LIVE &nbsp; • &nbsp; CONNECTED
              </div>

              <h1>
                Conversations
                <br />
                <span>without limits.</span>
              </h1>

              <p>
                A simple and powerful real-time chat platform
                built for instant communication using modern
                web technologies.
              </p>

              <div className="feature-grid">

                <div className="feature-card">
                  <div className="feature-icon purple">
                    ⚡
                  </div>

                  <div>
                    <strong>Instant Messaging</strong>
                    <span>
                      Messages delivered in real time
                    </span>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-icon green">
                    👥
                  </div>

                  <div>
                    <strong>Live Users</strong>
                    <span>
                      See who's online right now
                    </span>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-icon blue">
                    🔄
                  </div>

                  <div>
                    <strong>WebSocket Powered</strong>
                    <span>
                      Fast two-way communication
                    </span>
                  </div>
                </div>

                <div className="feature-card">
                  <div className="feature-icon orange">
                    🛡
                  </div>

                  <div>
                    <strong>Simple & Secure</strong>
                    <span>
                      Lightweight and easy to use
                    </span>
                  </div>
                </div>

              </div>

            </div>

            <div className="hero-footer">
              <span>Built with</span>
              <strong>React</strong>
              <span>•</span>
              <strong>Node.js</strong>
              <span>•</span>
              <strong>WebSockets</strong>
            </div>

          </section>


          {/* RIGHT SIDE */}

          <section className="join-section">

            <div className="join-card">

              <div className="join-card-top">
                <span className="secure-label">
                  ● LIVE CHAT
                </span>

                <span className="version">
                  v1.0
                </span>
              </div>

              <div className="join-icon">
                <span>💬</span>

                <div className="pulse"></div>
              </div>

              <h2>
                Join the conversation
              </h2>

              <p>
                Enter your name to start chatting
                with everyone online.
              </p>

              <div className="name-input">

                <label>
                  DISPLAY NAME
                </label>

                <div className="input-box">

                  <span className="user-symbol">
                    ◉
                  </span>

                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={username}
                    onChange={(event) =>
                      setUsername(event.target.value)
                    }
                    onKeyDown={handleUsernameKeyPress}
                  />

                </div>

              </div>

              <button
                className="join-button"
                onClick={joinChat}
              >
                <span>Enter Chat</span>
                <span className="arrow">→</span>
              </button>

              <div className="connection-status">

                <span className="status-dot"></span>

                <span>
                  Real-time connection ready
                </span>

              </div>

              <div className="join-divider">
                <span></span>
                <small>NO ACCOUNT REQUIRED</small>
                <span></span>
              </div>

              <div className="quick-info">

                <div>
                  <strong>⚡</strong>
                  <span>Instant</span>
                </div>

                <div>
                  <strong>👥</strong>
                  <span>Live users</span>
                </div>

                <div>
                  <strong>💬</strong>
                  <span>Group chat</span>
                </div>

              </div>

            </div>

          </section>

        </div>
      </div>
    );
  }


  /* =====================================================
     CHAT APPLICATION
  ===================================================== */

  return (
    <div className="app">

      {/* SIDEBAR */}

      <aside className="sidebar">

        <div className="brand">

          <div className="brand-icon">
            💬
          </div>

          <div>
            <h2>ChatSpace</h2>
            <span>Real-time messaging</span>
          </div>

        </div>

        <div className="sidebar-section">

          <div className="section-title">
            <span>ONLINE USERS</span>

            <span className="user-count">
              {users.length}
            </span>
          </div>

          <div className="user-list">

            {users.map((user, index) => (

              <div
                className="user-item"
                key={index}
              >

                <div className="avatar">
                  {getInitials(user)}
                </div>

                <div className="user-info">

                  <strong>
                    {user}
                    {user === username && " (You)"}
                  </strong>

                  <span>
                    <span className="online-dot"></span>
                    Online
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>

        <div className="sidebar-bottom">

          <div className="profile">

            <div className="avatar profile-avatar">
              {getInitials(username)}
            </div>

            <div className="profile-info">

              <strong>{username}</strong>

              <span>
                <span className="online-dot"></span>
                Active now
              </span>

            </div>

          </div>

          <button
            className="change-user"
            onClick={changeUser}
          >
            ⇄ Change User
          </button>

        </div>

      </aside>


      {/* CHAT AREA */}

      <main className="chat">

        <header className="chat-header">

          <div className="chat-header-info">

            <div className="group-avatar">
              👥
            </div>

            <div>

              <h1>General Chat</h1>

              <p>
                {users.length}{" "}
                {users.length === 1
                  ? "person"
                  : "people"}{" "}
                online
              </p>

            </div>

          </div>

          <div className="header-status">
            <span className="online-dot"></span>
            Live
          </div>

        </header>


        <section className="messages">

          {messages.length === 0 && (

            <div className="empty-state">

              <div className="empty-icon">
                💬
              </div>

              <h2>Start a conversation</h2>

              <p>
                Send a message to start chatting
                with everyone online.
              </p>

            </div>

          )}

          {messages.map((msg, index) => {

            if (msg.type === "notification") {

              return (
                <div
                  className="notification"
                  key={index}
                >
                  <span>•</span>
                  {msg.message}
                  <span>•</span>
                </div>
              );
            }

            const isMine =
              msg.username === username;

            return (
              <div
                className={`message-row ${
                  isMine ? "mine" : ""
                }`}
                key={index}
              >

                {!isMine && (
                  <div className="message-avatar">
                    {getInitials(msg.username)}
                  </div>
                )}

                <div className="message-content">

                  {!isMine && (
                    <div className="message-name">
                      {msg.username}
                    </div>
                  )}

                  <div
                    className={`bubble ${
                      isMine
                        ? "my-bubble"
                        : "other-bubble"
                    }`}
                  >
                    {msg.message}
                  </div>

                  <div className="message-time">
                    {msg.time}
                  </div>

                </div>

              </div>
            );
          })}

        </section>


        <div className="input-area">

          <div className="input-wrapper">

            <input
              type="text"
              placeholder="Write a message..."
              value={message}
              onChange={(event) =>
                setMessage(event.target.value)
              }
              onKeyDown={handleMessageKeyPress}
            />

            <button
              className="send-button"
              onClick={sendMessage}
            >
              Send
              <span>➤</span>
            </button>

          </div>

          <div className="input-hint">
            Press Enter to send
          </div>

        </div>

      </main>

    </div>
  );
}

export default App;