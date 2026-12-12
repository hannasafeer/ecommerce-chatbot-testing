import { type Page, type Locator } from "@playwright/test";

export class ChatPage {
  readonly input: Locator;
  readonly sendButton: Locator;
  readonly userMessages: Locator;
  readonly botMessages: Locator;
  readonly error: Locator;

  constructor(private page: Page) {
    this.input = page.getByTestId("message-input");
    this.sendButton = page.getByTestId("send-button");
    this.userMessages = page.getByTestId("user-message");
    this.botMessages = page.getByTestId("bot-message");
    this.error = page.getByTestId("error-message");
  }

  async open() {
    await this.page.goto("/");
  }

  async send(message: string) {
    await this.input.fill(message);
    await this.sendButton.click();
  }
}