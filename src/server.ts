import "dotenv/config";
import express from "express";
import { getAIReply } from "./llm.ts";

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post("/chat", async (req, res) => {
  const { message, customerId } = req.body ?? {};

  if (typeof message !== "string" || message.trim() === "") {
    return res.status(400).json({ error: "message is required" });
  }
  if (message.length > 500) {
    return res.status(400).json({ error: "message too long (max 500 characters)" });
  }

  try {
    const reply = await getAIReply(message.trim(), customerId);
    res.json({ reply });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Chatbot running at http://localhost:${PORT}`);
});