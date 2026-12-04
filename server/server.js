const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const app = express();

app.use(cors());

const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

// Store currently connected users
const users = new Map();

io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // User joins
  socket.on("join_chat", (username) => {
    socket.username = username;

    users.set(socket.id, username);

    console.log(`${username} joined the chat`);

    // Tell everyone about the new user
    socket.broadcast.emit("user_joined", {
      username: username
    });

    // Send updated user list
    io.emit("user_list", Array.from(users.values()));
  });

  // Receive message
  socket.on("send_message", (data) => {
    io.emit("receive_message", data);
  });

  // User disconnects
  socket.on("disconnect", () => {
    if (socket.username) {
      console.log(`${socket.username} left the chat`);

      users.delete(socket.id);

      socket.broadcast.emit("user_left", {
        username: socket.username
      });

      // Send updated user list
      io.emit("user_list", Array.from(users.values()));
    }

    console.log("User disconnected:", socket.id);
  });
});

server.listen(5000, () => {
  console.log("Server running on port 5000");
});