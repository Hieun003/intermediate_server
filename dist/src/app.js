"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const express_1 = __importDefault(require("express"));
const http_1 = __importDefault(require("http"));
const socket_io_1 = require("socket.io");
const socket_io_client_1 = require("socket.io-client");
const firebase_1 = __importDefault(require("./firebaseKey/firebase"));
const app = (0, express_1.default)();
app.use(express_1.default.json());
let deviceToken = null;
const server = http_1.default.createServer(app);
const io = new socket_io_1.Server(server, { cors: { origin: "*" } });
app.post("/register-token", (req, res) => {
    const { token } = req.body;
    deviceToken = token;
    console.log("📌 Token saved:", token);
    res.json({ message: "Token registered" });
});
const mainServerSocket = (0, socket_io_client_1.io)("https://spices-notice.bpg.vn", {
    transports: ["websocket"],
});
mainServerSocket.on("connect", () => {
    console.log("🔌 Mid-server connected to MAIN server:", mainServerSocket.id);
});
mainServerSocket.on("order:update", async (data) => {
    console.log("📥 Received order update from MAIN server:", data);
    io.emit("order:update", data);
    let newData = data;
    let message = '';
    if (newData.new_menu) {
        message += "Menu thay đổi:";
        for (const item of newData.new_menu) {
            message += `\n${item.qty} x ${item.item}`;
        }
    }
    if (deviceToken) {
        try {
            await firebase_1.default.messaging().send({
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
        }
        catch (err) {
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
//# sourceMappingURL=app.js.map