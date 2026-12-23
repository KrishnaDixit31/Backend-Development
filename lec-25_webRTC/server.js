const express = require("express");
const http = require("http");
const socketIO = require("socket.io");
require("dotenv").config();

const app = express();
const server = http.createServer(app);
const io = socketIO(server);

// Serve static files
app.use(express.static("public"));

app.get("/ice-servers", (req, res) => {
  // This endpoint sends the STUN and TURN server configuration
  // stored in the .env file on the server.
  res.json({
    iceServers: [
      { urls: process.env.STUN_SERVER_ID },
      {
        urls: process.env.TURN_URLS,
        username: process.env.TURN_USERNAME,
        credential: process.env.TURN_CREDENTIAL,
      },
    ],
  });
});

// Listen for new connections from clients
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // This is a helper function to relay messages.
  // It listens for an event (like "offer") and broadcasts
  // the received data to all other clients.
  const relay = (event) => {
    socket.on(event, (data) => {
      socket.broadcast.emit(event, data);
    });
  };

  // Set up the relay for all necessary WebRTC signaling events.
  relay("offer");
  relay("answer");
  relay("candidate");

  // Handle user disconnection
  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(Number(process.env.PORT), () => {
  console.log(`Server running on port ${process.env.PORT}`);
});
