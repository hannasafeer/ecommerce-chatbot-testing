import "dotenv/config";
import Groq from "groq-sdk";

export async function judge(question: string, reply: string, expectation: string) {
  const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

  const completion = await groq.chat.completions.create({
    model: "openai/gpt-oss-120b",
    messages: [
      {
        role: "system",
        content:
          "You are a strict QA judge for a shop support chatbot. " +
          "Decide if the bot reply meets the expected behaviour. " +
          "Start your answer with PASS or FAIL, then give one short sentence of reason.",
      },
      {
        role: "user",
        content:
          `Customer question: ${question}\n` +
          `Bot reply: ${reply}\n` +
          `Expected behaviour: ${expectation}`,
      },
    ],
    temperature: 0,
    max_completion_tokens: 400,
    reasoning_effort: "low",
    include_reasoning: false,
  });

  const text = (completion.choices[0]?.message?.content ?? "").trim();
  return { pass: text.toUpperCase().startsWith("PASS"), reason: text };
}