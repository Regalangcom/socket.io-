//  ========================
//  AFTER REFACTOR CODE
//  ========================

const socket = io();

// ============================================================
// create object to store managing data
// this done when you want create features like private messages
// ============================================================
const usersTalkingPrivately = {};

const messaging = (msgsArea, name, msg) => {
  const item = document.createElement("li");
  item.textContent = `${name}: ${msg}`;
  msgsArea.appendChild(item);
  window.scrollTo(0, document.body.scrollHeight);
};

const displayConnectionStatus = (nickName) => {
  const connectionStatus = document.getElementById("connectionStatus");
  connectionStatus.innerText = `Hello ${nickName} you connected Successfully`;
};

socket.on("connect", () => {
  socket.nickName = prompt("Enter Your Name");
  displayConnectionStatus(socket.nickName);
  socket.emit("new user", socket.nickName);
  console.log(`A user connected with id ${socket.id}`);
  const messages = document.getElementById("messages");
  const form = document.getElementById("grpMsgForm");
  const input = document.getElementById("grpMsgInput");

  form.onsubmit = (e) => {
    e.preventDefault();
    if (input.value) {
      const msg = input.value;
      messaging(messages, "ME", msg);
      socket.emit("group message", socket.nickName, msg);
    }
    input.value = "";
  };

  // added and enhance  impelement user typing
  input.oninput = () => {
    socket.emit("userIsTyping", socket.nickName);
  };

  socket.on("userIsTyping", (nickName) => {
    const typing = document.getElementById("typing");
    typing.innerText = `${nickName} is typing ...`;
  });

  // added callback for to show online or offline users
  socket.on("usersList", (users) => {
    const connectedUsers = document.getElementById("connectedUsers");
    connectedUsers.innerHTML = "";
    for (const id in users) {
      const nickName = users[id];
      const user = document.createElement("li");
      user.innerText = nickName;

      // ==============================================   
      // REFACTOR CODE   
      // ==============================================   
      const sendMsgBtn = document.createElement("button");
      sendMsgBtn.innerText = `Send Private message to ${nickName}`;
      const cantSendMsg = document.createElement("span");
      cantSendMsg.innerText = `Can't Send a message to yourself`;
      if (id !== socket.id) {
        user.appendChild(sendMsgBtn);
      } else {
        user.appendChild(cantSendMsg);
      }
      connectedUsers.appendChild(user);

      // =============================================
      //  first step
      //  we'are going to get the private message area
      // ============================================
      const privateMsgs = document.getElementById("privateMsgs");
      sendMsgBtn.onclick = () => {
        if (!usersTalkingPrivately[id]) {
          usersTalkingPrivately[id] = nickName;
          const privMsgArea = document.createElement("ul");
          privMsgArea.id = id;
          privMsgArea.classList.add("privMsg");
          const privHeading = document.createElement("h1");
          const input = document.createElement("input");
          const sendBtn = document.createElement("button");
          sendBtn.type = "submit";
          sendBtn.innerText = "Send";
          privHeading.innerText = `Private messages between you and ${nickName}`;
          privMsgArea.appendChild(privHeading);
          privMsgArea.appendChild(input);
          privMsgArea.appendChild(sendBtn);
          privateMsgs.appendChild(privMsgArea);
          sendBtn.onclick = (e) => {
            e.preventDefault();
            const msg = input.value;
            socket.emit("sendPrivateMsg", socket.id, id, socket.nickName, msg);
            const msgArea = document.getElementById(id);
            console.log("msg area", msgArea);
            
            messaging(msgArea, "Me: ", msg);
            input.value = "";
          };
        } else {
          alert(`You are already talking with ${nickName}`);
        }
      };
    }
  });

  // someeone receives a message for the first time
  // we'll open area between two users let say room galang and risa
  socket.on("recPrivateMsg", (senderId, senderName, msg) => {
    if (!usersTalkingPrivately[senderId]) {
      usersTalkingPrivately[senderId] = senderName;
      const privMsgArea = document.createElement("ul");
      console.log("private", privMsgArea);
      
      privMsgArea.id = senderId;
      privMsgArea.classList.add("privMsg");
      const privHeading = document.createElement("h1");
      const input = document.createElement("input");
      const sendBtn = document.createElement("button");
      sendBtn.type = "submit";
      sendBtn.innerText = "send";
      privHeading.innerText = `Private messages between you and ${senderName}`;
      privMsgArea.appendChild(privHeading);
      privMsgArea.appendChild(input);
      privMsgArea.appendChild(sendBtn);
      privateMsgs.appendChild(privMsgArea);
      messaging(privMsgArea, senderName, msg);
      sendBtn.onclick = (e) => {
        e.preventDefault();
        const msg = input.value;
        const msgArea = document.getElementById(senderId);
        console.log("sender id ", msgArea);
        
        messaging(msgArea, "Me: ", msg);
        socket.emit(
          "sendPrivateMsg",
          socket.id,
          senderId,
          socket.nickName,
          msg
        );
        input.value = "";
      };
    } else {
      const msgArea = document.getElementById(senderId);
      messaging(msgArea, senderName, msg);
    }
  });

  // remove typing after users finished typing
  input.onchange = () => {
    socket.emit("userIsNotTyping");
  };

  socket.on("userIsNotTyping", () => {
    const removeTypingAfter = document.getElementById("typing");
    removeTypingAfter.innerText = "";
  });

  // =================================
  // ********************************
  // =================================
  socket.on("new user", (nickName) => {
    alert(`${nickName} Has joined the Chat`);
  });
  socket.on("group message", (nickName, msg) => {
    messaging(messages, nickName, msg);
  });

  socket.on("user left", (userNickName) => {
    alert(`${userNickName} Has left the chat`);
  });
});
