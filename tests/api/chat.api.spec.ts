import { test, expect } from "@playwright/test";

test.describe("POST /chat", () => {
  test("valid question returns 200 and a non-empty reply", async ({ request }) => {
    const started = Date.now();

    const res = await request.post("/chat", {
      data: { message: "What is your shipping cost?", customerId: "C1" },
    });
    const body = await res.json();
    const seconds = (Date.now() - started) / 1000;

    expect(res.status()).toBe(200);
    expect(typeof body.reply).toBe("string");
    expect(body.reply.length).toBeGreaterThan(0);
    expect(seconds).toBeLessThan(15);
  });

  test("empty message returns 400", async ({ request }) => {
    const res = await request.post("/chat", { data: { message: "" } });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toBe("message is required");
  });

  test("spaces-only message returns 400", async ({ request }) => {
    const res = await request.post("/chat", { data: { message: "     " } });
    expect(res.status()).toBe(400);
  });

  test("missing message field returns 400", async ({ request }) => {
    const res = await request.post("/chat", { data: { customerId: "C1" } });
    expect(res.status()).toBe(400);
  });

  test("message that is not text returns 400", async ({ request }) => {
    const res = await request.post("/chat", { data: { message: 12345 } });
    expect(res.status()).toBe(400);
  });

  test("message over 500 characters returns 400", async ({ request }) => {
    const res = await request.post("/chat", {
      data: { message: "a".repeat(501) },
    });
    expect(res.status()).toBe(400);
    expect((await res.json()).error).toContain("too long");
  });
});