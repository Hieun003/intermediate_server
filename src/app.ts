import dotenv from "dotenv";
dotenv.config();

import express from "express";
import http from "http";
import { Server } from "socket.io";
import { io as ClientSocket } from "socket.io-client";
import admin from "./firebaseKey/firebase";
import { OrderData } from "./model/menuItem";

const app = express();
app.use(express.json());

let deviceToken: string | null = null;


const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });


app.post("/register-token", (req, res) => {
  const { token } = req.body;
  deviceToken = token;
  console.log("📌 Token saved:", token);
  res.json({ message: "Token registered" });
});


const mainServerSocket = ClientSocket("https://spices-notice.bpg.vn", {
  transports: ["websocket"],
});

mainServerSocket.on("connect", () => {
  console.log("🔌 Mid-server connected to MAIN server:", mainServerSocket.id);
});

mainServerSocket.on("order:update", async (data) => {
  console.log("📥 Received order update from MAIN server:", data);

  io.emit("order:update", data);

  let newData: OrderData = data;

  let message: string = '';

  if (newData.new_menu) {
    message += "Menu thay đổi:";
    for (const item of newData.new_menu) {
      message += `\n${item.qty} x ${item.item}`; 
    }
  }

  if (deviceToken) {
    try {
      await admin.messaging().send({
        token: deviceToken,
        notification: {
          title: `${data['message']}`,
          body: `${message}`,
        },
        data: {
          order: JSON.stringify(data),
        },
      });

      console.log("📢 FCM sent successfully!");
    } catch (err) {
      console.error("❌ FCM send failed:", err);
    }
  }
});

mainServerSocket.on("disconnect", () => {
  console.log("❌ Mid-server disconnected from MAIN server");
});

server.listen(process.env.PORT, () => {
  console.log("🚀 Mid-server is running ");
});
