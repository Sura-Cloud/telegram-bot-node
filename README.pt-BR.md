# Bot do Telegram em Node.js

Um bot pequeno do Telegram, pronto para rodar e fácil de mudar. Ele responde em português ou inglês, conforme o aplicativo de cada pessoa. Cabe no plano Free da Sura.

## Colocar no ar

1. Pegue um token: fale com o [@BotFather](https://t.me/BotFather) no Telegram e mande `/newbot`.
2. Publique esta pasta na [Sura](https://suracloud.dev) e ponha o token na variável `TELEGRAM_TOKEN`.
3. Abra o seu bot no Telegram e mande `/start`.

Nunca coloque o token no código: quem tem o token controla o bot.

## Rodar no seu computador

```sh
cp .env.example .env   # TELEGRAM_TOKEN=...
npm install
node --env-file=.env index.js
```

## Deixar do seu jeito

Os comandos e o que o bot diz estão em `index.js`. Copie um comando, mude e publique de novo.
