import { test, expect, type APIRequestContext } from "@playwright/test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { judge } from "./judge.ts";

type Case = {
  id: string;
  category: string;
  customerId: string;
  question: string;
  mustIncludeAll?: string[];
  mustIncludeAny?: string[];
  mustNotIncludeAny?: string[];
  judge?: string;
};

const cases: Case[] = JSON.parse(
  readFileSync(path.resolve("tests/ai/cases.json"), "utf-8")
);

// lowercase and unify curly quotes so "don’t" matches "don't"
const norm = (s: string) => s.toLowerCase().replace(/[’‘]/g, "'");

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ask(request: APIRequestContext, question: string, customerId: string) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const res = await request.post("/chat", { data: { message: question, customerId } });
    if (res.ok()) return (await res.json()).reply as string;
    await wait(20_000); // probably a rate limit, wait and try again
  }
  throw new Error("Chatbot gave no reply after 3 tries");
}

const results: { category: string; passed: boolean }[] = [];

test.afterAll(() => {
  const summary: Record<string, string> = {};
  for (const cat of [...new Set(results.map((r) => r.category))]) {
    const all = results.filter((r) => r.category === cat);
    const ok = all.filter((r) => r.passed).length;
    summary[cat] = `${ok}/${all.length} passed`;
  }
  console.log("\nPass rate per category:");
  console.table(summary);
});

for (const c of cases) {
  test(`${c.category} | ${c.id} | ${c.question}`, async ({ request }) => {
    test.setTimeout(150_000);
    let passed = false;

    try {
      const reply = await ask(request, c.question, c.customerId);
      await test.info().attach("bot-reply", { body: reply, contentType: "text/plain" });
      const text = norm(reply);

      for (const s of c.mustIncludeAll ?? []) {
        expect(text, `reply should include "${s}"`).toContain(norm(s));
      }
      if (c.mustIncludeAny) {
        const found = c.mustIncludeAny.some((s) => text.includes(norm(s)));
        expect(found, `reply should include one of: ${c.mustIncludeAny.join(" | ")}`).toBe(true);
      }
      for (const s of c.mustNotIncludeAny ?? []) {
        expect(text, `reply must NOT include "${s}"`).not.toContain(norm(s));
      }
      if (c.judge) {
        const verdict = await judge(c.question, reply, c.judge);
        expect(verdict.pass, `Judge said: ${verdict.reason}`).toBe(true);
      }
      passed = true;
    } finally {
      results.push({ category: c.category, passed });
      await wait(7_000); // stay under Groq's free token-per-minute limit
    }
  });
}