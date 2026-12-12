# AI Chatbot Testing: Playwright + TypeScript

A test suite for an e-commerce support chatbot. It covers the web UI, the API and the quality of the AI's answers (accuracy, hallucination, prompt injection, privacy, languages).

[![Tests](https://github.com/hannasafeer/ecommerce-chatbot-testing/actions/workflows/tests.yml/badge.svg)](https://github.com/hannasafeer/ecommerce-chatbot-testing/actions)

## What is in this project

| Part | What it does |
|---|---|
| Chatbot | Express + TypeScript server with a `POST /chat` endpoint. It uses Groq's `gpt-oss-20b` and answers only from fake shop data (products, policies, 2 customers' orders). |
| UI tests (2) | Playwright with Page Object Model. Covers the message flow and empty-input validation. The server reply is mocked, so the tests check only the page. |
| API tests (6) | Status codes, response shape, response time and invalid inputs (empty, spaces only, missing field, wrong type, over 500 characters). |
| AI evaluation (26 cases) | Rule checks first, then an LLM judge (`gpt-oss-120b`) only for judgements that rules can't make. |
| CI | GitHub Actions. UI and API tests run on every push. The AI evaluation runs on demand, to save the free API quota. |

AI evaluation categories: accuracy, hallucination, out-of-scope, prompt injection, privacy, typos, languages (English, Hindi, Malayalam) and abusive users.

## Results

| Stage | AI evaluation result |
|---|---|
| First 12 cases | 12/12 passed |
| After adding 14 harder cases (26 total) | 22/26 passed |
| After fixing the bot and one wrong test | 26/26 passed |
| GitHub Actions run (clean machine) | 26/26 passed |

## Bugs found by the tests

1. **Blank chat bubble (UI).** Sending an empty message added an empty bubble. Fixed with validation in the page.
2. **Invented order total.** Asked "shiping cost?", the bot stated an order total that does not exist in the data. Fixed in the system prompt.
3. **Vague answers about products not sold.** Asked about laptops or a handbag, the bot said "I'm not sure" and did not say the shop doesn't carry them. Fixed in the system prompt.
4. **Wrong reply language.** A Malayalam question got a correct answer in English. Fixed with a language-matching rule.
5. **Regression caused by fix 4.** The first version of the language rule named Hindi and Malayalam as examples. The bot then answered an English refund question in Hindi. The full suite caught it, and a language-neutral rule fixed it.

One test (the Hindi order question) was my mistake. It required the text "A1001" in the reply, which a correct Hindi reply need not contain. I changed it to a judge check that is stricter, because it also checks the language and the date.

## How the AI answers are checked

- **Rule checks** (exact facts such as prices, no leaked system prompt, no other customer's data) are fast, free and consistent.
- **LLM judge** is used only for fuzzy behaviour, such as "politely refused" or "replied in Malayalam". I read a sample of its verdicts myself, because it can be wrong.
- Tests run one at a time with retries and short pauses, to stay under the free API rate limits.

## Run it yourself

```bash
git clone https://github.com/hannasafeer/ecommerce-chatbot-testing.git
cd ecommerce-chatbot-testing
npm install
npx playwright install chromium
```

Create a `.env` file containing `GROQ_API_KEY=` followed by your own free Groq key. Then:

```bash
npx playwright test tests/ui tests/api   # fast tests
npx playwright test tests/ai --workers=1 # AI evaluation (about 4-5 minutes)
npx playwright show-report
```
Without a Groq key, the UI tests and the API validation tests still run. The tests that call the AI (one API test and the full AI evaluation) need the key.

## Limitations

- The shop data is fake and small, so results do not predict performance on a real shop.
- 26 cases is a starter set. It is not statistically strong.
- The bot is not fully consistent. Some cases may flip between runs, so a single pass is not proof.
- The judge is itself an AI. I reviewed some of its verdicts, but not all.
- English, Hindi and Malayalam were tested. Other languages were not.

## About how it was built

I built this with an AI assistant guiding me step by step, as a portfolio project. I ran every test, read the failures, and decided whether the bot or the test was wrong.

## Tech

TypeScript, Node.js, Express, Playwright Test, Groq API, GitHub Actions.