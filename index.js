const TelegramBot = require("node-telegram-bot-api");
const express = require("express");
const path = require("path");

const TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;
const RENDER_URL = process.env.RENDER_URL;
const CHANNEL = "https://t.me/HotEmpire18";

const bot = new TelegramBot(TOKEN, { webHook: { port: PORT } });
bot.setWebHook(`${RENDER_URL}/bot${TOKEN}`);

const app = express();
app.use(express.json());
app.use(express.static("public"));

app.post(`/bot${TOKEN}`, (req, res) => {
  bot.processUpdate(req.body);
  res.sendStatus(200);
});

app.get("/join/:platform", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "landing.html"));
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "landing.html"));
});

app.listen(PORT, () => console.log(`Server live on ${PORT}`));

// ─── KEYBOARDS ────────────────────────────────────────────
const mainMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "📱 WhatsApp এ যোগ দাও", callback_data: "platform_whatsapp" }],
      [{ text: "✈️ Telegram এ যোগ দাও", callback_data: "platform_telegram" }],
      [{ text: "💬 IMO তে যোগ দাও", callback_data: "platform_imo" }],
      [{ text: "🔥 সরাসরি চ্যানেলে যাও", url: CHANNEL }],
    ],
  },
};

const backMenu = {
  reply_markup: {
    inline_keyboard: [
      [{ text: "🔙 মেইন মেনুতে ফিরে যাও", callback_data: "main_menu" }],
    ],
  },
};

function platformMenu(platform, link) {
  return {
    reply_markup: {
      inline_keyboard: [
        [{ text: `🎬 ফ্রি ভিডিও দেখো`, url: link }],
        [{ text: "🔴 লাইভ চ্যাটে যোগ দাও", url: CHANNEL }],
        [{ text: "🔙 পিছনে যাও", callback_data: "main_menu" }],
      ],
    },
  };
}

// ─── WELCOME ──────────────────────────────────────────────
const welcomeMsg = `
💋 *স্বাগতম HotEmpire তে!* 💋

🔥 আমাদের সাথে যোগ দাও এবং উপভোগ করো:

🎬 একচেটিয়া ভিডিও কন্টেন্ট
🔴 লাইভ চ্যাট ও আড্ডা
💃 নতুন কন্টেন্ট প্রতিদিন
🌟 ফ্রিতে দেখার সুযোগ

👇 *তোমার পছন্দের প্ল্যাটফর্ম বেছে নাও:*
`;

// ─── /start ───────────────────────────────────────────────
bot.onText(/\/start/, (msg) => {
  const chatId = msg.chat.id;
  const name = msg.from.first_name || "বন্ধু";

  bot.sendPhoto(chatId,
    "https://hc1.checker.in/file2link/photos/file_709362.jpg/file_709362.jpg",
    {
      caption: `হ্যালো *${name}* 👋\n\n${welcomeMsg}`,
      parse_mode: "Markdown",
      ...mainMenu,
    }
  );
});

// ─── /menu ────────────────────────────────────────────────
bot.onText(/\/menu/, (msg) => {
  bot.sendMessage(msg.chat.id, welcomeMsg, {
    parse_mode: "Markdown",
    ...mainMenu,
  });
});

// ─── CALLBACKS ────────────────────────────────────────────
bot.on("callback_query", (query) => {
  const chatId = query.message.chat.id;
  const msgId = query.message.message_id;
  const data = query.data;

  bot.answerCallbackQuery(query.id);

  if (data === "main_menu") {
    bot.editMessageCaption
      ? bot.editMessageText(welcomeMsg, {
          chat_id: chatId,
          message_id: msgId,
          parse_mode: "Markdown",
          ...mainMenu,
        })
      : null;
    return;
  }

  const platforms = {
    platform_whatsapp: {
      name: "WhatsApp",
      emoji: "📱",
      link: `${RENDER_URL}/join/whatsapp`,
      msg: `📱 *WhatsApp এ যোগ দাও!*\n\n🔥 ফ্রিতে ভিডিও দেখো\n💬 লাইভ চ্যাটে অংশ নাও\n🌟 প্রতিদিন নতুন কন্টেন্ট\n\n👇 নিচের বাটনে চাপো:`,
    },
    platform_telegram: {
      name: "Telegram",
      emoji: "✈️",
      link: CHANNEL,
      msg: `✈️ *Telegram এ যোগ দাও!*\n\n🔥 একচেটিয়া কন্টেন্ট\n🔴 লাইভ আড্ডা\n🌟 সম্পূর্ণ ফ্রি\n\n👇 নিচের বাটনে চাপো:`,
    },
    platform_imo: {
      name: "IMO",
      emoji: "💬",
      link: `${RENDER_URL}/join/imo`,
      msg: `💬 *IMO তে যোগ দাও!*\n\n🔥 ফ্রি ভিডিও কল\n💃 লাইভ কন্টেন্ট\n🌟 প্রতিদিন আপডেট\n\n👇 নিচের বাটনে চাপো:`,
    },
  };

  if (platforms[data]) {
    const p = platforms[data];
    bot.editMessageText(p.msg, {
      chat_id: chatId,
      message_id: msgId,
      parse_mode: "Markdown",
      ...platformMenu(p.name, p.link),
    });
  }
});

// ─── UNKNOWN ──────────────────────────────────────────────
bot.on("message", (msg) => {
  if (msg.text && !msg.text.startsWith("/")) {
    bot.sendMessage(
      msg.chat.id,
      "💋 /start লেখো এবং আমাদের সাথে যোগ দাও!",
      { parse_mode: "Markdown" }
    );
  }
});
