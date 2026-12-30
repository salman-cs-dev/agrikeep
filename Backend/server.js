require("dotenv").config();
const http = require("http");
const app = require("./src/app");
const { initSocket } = require("./src/services/socket.service");

const PORT = process.env.PORT || 4002;

const server = http.createServer(app);

initSocket(server);

server.listen(PORT, () => {
  console.log("--------------------------------------------------");
  console.log(`FARMER SERVICE RUNNING ON PORT ${PORT}`);
  console.log("--------------------------------------------------");
});

