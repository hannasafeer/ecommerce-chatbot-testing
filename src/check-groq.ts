
import "dotenv/config";
import { getAIReply } from "./llm.ts";

async function testGroq() {
  try {
    console.log("Connecting to Groq...");

    const answer = await getAIReply(
      "What can you help an e-commerce customer with?"
    );

    console.log("\nAI Response:");
    console.log(answer);

    console.log("\nGroq connection successful!");

  } catch (error) {
    console.error("Groq connection failed:");

    if (error instanceof Error) {
      console.error(error.message);
    }

    process.exitCode = 1;
  }
}

testGroq();
