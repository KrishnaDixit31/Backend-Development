const express = require("express");
require("dotenv").config();
const main = require("./aiChat");

const app = express();
app.use(express.json());

const chatHistory = {};

app.post("/chat", async (req, res) => {
  try {
    const { id, msg } = req.body;

    if (!chatHistory[id]) {
      chatHistory[id] = [];
    }

    const chat = chatHistory[id];

    const promptMsg = [...chat, { role: "user", parts: [{ text: msg }] }];

    const ans = await main(promptMsg);

    chat.push({ role: "user", parts: [{ text: msg }] });
    chat.push({ role: "model", parts: [{ text: ans }] });

    res.status(200).send(ans);
  } catch (error) {
    res.status(500).send("Error: " + error.message);
  }
});

app.listen(Number(process.env.PORT), () => {
  console.log(`Server is running on port no. ${process.env.PORT}`);
});
