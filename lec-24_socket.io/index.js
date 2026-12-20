const express = require("express");
const app = express();
const path = require("path");

const { Server } = require("socket.io");
const http = require("http");

const server = http.createServer(app);

//* Connect/Upgrade this normal server into WebSocket.
const io = new Server(server);

//* To server HTML file from backend.
app.use("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

//* How to establish connection.
io.on("connection", (socket) => {
  // socket.on("message", (data) => {
  //   // io.emit("new-message", data); // This will send message to all users including user also.
  //   socket.broadcast.emit("new-message", data);
  // });

  socket.on("message", ({ room, msg }) => {
    socket.to(room).emit("new-message", msg);
  });

  socket.on("join-room", (room) => {
    // socket.join(room);

    // Leave previous room
    if (socket.data.room) {
      socket.leave(socket.data.room);
    }

    // Join new room
    socket.join(room);

    // Save current room
    socket.data.room = room;
  });

  //* How to disconnect one socket.
  socket.on("disconnect", () => {
    console.log("Disconnect Successfully.");
  });
});

server.listen(3000, () => {
  console.log("Server is listening on port no. 3000");
});
