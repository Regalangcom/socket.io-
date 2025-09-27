const express = require("express");
const app = express();

const http = require("http");
const { Server } = require("socket.io");

const server = http.createServer(app);

const io = new Server(server);

const PORT = 3000;

let connectedUsers = {};

app.use(express.static("client"));

io.on("connection", (socket) => {
  // send all client on except the sender
  socket.broadcast.emit("new user", socket.id);
  // console.log(`A user connected from id ${socket.id}`);

  // added nickname after create function in script.js
  socket.on("new user", (nickName) => {
    // added properti this , so that value nickname also obtained by the server
    socket.nickName = nickName;
    // added online users
    connectedUsers[socket.id] = socket.nickName;
    console.log("connected users", connectedUsers);
    io.emit("usersList", connectedUsers);

    console.log(`${nickName} success connected from id ${socket.id}`);
    socket.broadcast.emit("new user", nickName);
  });

  // ====================================================
  // Added for create callback to client
  // because you want create features like private message
  // ====================================================

  socket.on("sendPrivateMsg", (senderId, recID, senderName, msg) => {
    // method to send all event to room spesific
    socket.to(recID).emit("recPrivateMsg", senderId, senderName, msg);
    console.log(`${recID}, ${senderName}, ${msg}`);
    
  });

  // group
  socket.on("group message", (nickName, msg) => {
    console.log("messages", msg);
    // send all client online
    // refacttor to using method broadcast
    // io.emit('group message', msg)
    socket.broadcast.emit("group message", nickName, msg);
  });

  // enchance chat real-time with added fitur typing users
  socket.on("userIsTyping", (nickName) => {
    socket.broadcast.emit("userIsTyping", nickName);
  });

  // remove after users finished typing
  socket.on("userIsNotTyping", () => {
    socket.broadcast.emit("userIsNotTyping");
  });

  socket.on("disconnect", () => {
    // console.log(`User id ${socket.id} disconnect`);
    console.log(`${socket.nickName}  disconnected from id ${socket.id}`);
    socket.broadcast.emit("user left", socket.nickName);

    // added delete for terminite offline users
    delete connectedUsers[socket.id];
    console.log("connected Users", connectedUsers);
    io.emit("usersList", connectedUsers);

    // socket.broadcast.emit('user diconnected', socket.id)
  });
});

server.listen(PORT, () => {
  console.log(`port in running ${PORT}`);
});
