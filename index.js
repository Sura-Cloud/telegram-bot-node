import { setTimeout as sleep } from 'node:timers/promises'
import { Bot, GrammyError, InlineKeyboard } from 'grammy'

const token = process.env.TELEGRAM_TOKEN?.trim()
if (!token) {
  console.error('TELEGRAM_TOKEN is missing. Add it in Variables and deploy again.')
  console.error('Falta TELEGRAM_TOKEN. Adicione em Variáveis e publique de novo.')
  process.exit(1)
}

// What the bot says. Each person reads it in the language of their own Telegram.
const texts = {
  en: {
    hello: (name) => `Hi, ${name}! Send me a message and I will repeat it. See /help for more.`,
    help: 'Here is what I can do:',
    rolled: (n) => `🎲 You rolled ${n}`,
    again: 'Roll again',
    onlyText: 'For now I only understand text.',
    commands: [
      { command: 'start', description: 'Say hello' },
      { command: 'help', description: 'What this bot can do' },
      { command: 'roll', description: 'Roll a die' },
    ],
  },
  pt: {
    hello: (name) => `Oi, ${name}! Mande uma mensagem que eu repito. Veja mais em /help.`,
    help: 'Isto é o que eu sei fazer:',
    rolled: (n) => `🎲 Você tirou ${n}`,
    again: 'Rolar de novo',
    onlyText: 'Por enquanto eu só entendo texto.',
    commands: [
      { command: 'start', description: 'Dizer oi' },
      { command: 'help', description: 'O que este bot sabe fazer' },
      { command: 'roll', description: 'Rolar um dado' },
    ],
  },
}
const text = (ctx) => (ctx.from?.language_code?.startsWith('pt') ? texts.pt : texts.en)

const bot = new Bot(token)

// To add a command: copy one of these, change it, put it in the two lists above, deploy.
bot.command('start', (ctx) => ctx.reply(text(ctx).hello(ctx.from?.first_name ?? '')))

bot.command('help', (ctx) => {
  const t = text(ctx)
  return ctx.reply([t.help, ...t.commands.map((c) => `/${c.command} · ${c.description}`)].join('\n'))
})

const roll = (ctx) => [text(ctx).rolled(Math.floor(Math.random() * 6) + 1), { reply_markup: new InlineKeyboard().text(text(ctx).again, 'roll') }]
bot.command('roll', (ctx) => ctx.reply(...roll(ctx)))
bot.callbackQuery('roll', async (ctx) => {
  await ctx.answerCallbackQuery()
  await ctx.reply(...roll(ctx))
})

// Everything else sent in a private chat; in groups the bot only answers commands.
const direct = bot.chatType('private')
direct.on('message:text', (ctx) => ctx.reply(ctx.message.text))
direct.on('message', (ctx) => ctx.reply(text(ctx).onlyText))

// Without this, a failed answer would end the bot.
bot.catch(({ error }) => console.error('An answer failed:', error))

// A deploy or a stop sends SIGTERM: finish the current messages before going.
let stopping = false
for (const signal of ['SIGTERM', 'SIGINT']) {
  process.once(signal, async () => {
    console.log('Shutting down')
    stopping = true
    if (bot.isRunning()) await bot.stop().catch(() => {})
    process.exit(0)
  })
}

while (!stopping) {
  try {
    await bot.api.setMyCommands(texts.en.commands)
    await bot.api.setMyCommands(texts.pt.commands, { language_code: 'pt' })
    await bot.start({ onStart: (me) => console.log(`Online as @${me.username}`) })
  } catch (error) {
    if (error instanceof GrammyError && (error.error_code === 401 || error.error_code === 404)) {
      console.error('Telegram refused TELEGRAM_TOKEN. Get it again from @BotFather, with /token.')
      console.error('O Telegram recusou o TELEGRAM_TOKEN. Pegue de novo com o @BotFather, em /token.')
      process.exit(1)
    }
    // 409: another copy of the bot is still running, usually the previous deploy on its way out.
    console.error('Could not talk to Telegram, trying again in 5 seconds:', error.message)
    await sleep(5000)
  }
}
