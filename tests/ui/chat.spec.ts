import { test, expect } from "@playwright/test";
import { ChatPage } from "../pages/ChatPage.ts";
test.describe("Chat UI", () => {
  let chat: ChatPage;

  test.beforeEach(async ({ page }) => {
    chat = new ChatPage(page);
    await chat.open();
  });

  test("shows the user's message and the bot's reply", async ({ page }) => {
    // Fake the server reply so this test checks only the UI
    await page.route("**/chat", (route) =>
      route.fulfill({ json: { reply: "Your order A1001 has shipped." } })
    );

    await chat.send("Where is my order?");

    await expect(chat.userMessages).toHaveText(["Where is my order?"]);
    await expect(chat.botMessages).toHaveText(["Your order A1001 has shipped."]);
  });

  test("empty message shows an error and no empty bubble", async () => {
    await chat.send("");

    await expect(chat.error).toHaveText("message is required");
    await expect(chat.userMessages).toHaveCount(0);
  });
});