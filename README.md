# Telegram bot in Node.js

A small Telegram bot, ready to run and easy to change. It answers in English or Portuguese, following each person's own app. It fits Sura's Free plan.

## Put it online

1. Get a token: talk to [@BotFather](https://t.me/BotFather) on Telegram and send `/newbot`.
2. Publish this folder on [Sura](https://suracloud.dev) and set the variable `TELEGRAM_TOKEN` to the token.
3. Open your bot on Telegram and send `/start`.

Never put the token in the code: whoever has it controls the bot.

## Run it on your computer

```sh
cp .env.example .env   # TELEGRAM_TOKEN=...
npm install
node --env-file=.env index.js
```

## Make it yours

The commands and what the bot says are in `index.js`. Copy a command, change it and deploy again.
