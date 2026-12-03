const TelegramBot = require("node-telegram-bot-api");
const express = require("express");
const path = require("path");

const TOKEN = process.env.BOT_TOKEN;
const PORT = process.env.PORT || 3000;
const RENDER_URL = process.env.RENDER_URL;
const CHANNEL = "https://t.me/HotEmpire18";

const VIDEO_WELCOME = "http://hc1.checker.in/file2link/videos/file_709361.mp4";
const VIDEO_BG1 = "http://hc1.checker.in/file2link/videos/file_709355.mp4/";
const VIDEO_BG2 = "http://hc1.checker.in/file2link/videos/file_709356.mp4/";

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "landing.html"));
});

app.get("/join/:platform", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "landing.html"));
});

const server = app.listen(PORT, () => {
  console.log(`⚡ Server চালু port ${PORT}`);

  const bot = new TelegramBot(TOKEN, { webHook: false });

  bot.setWebHook(`${RENDER_URL}/bot${TOKEN}`).then(() => {
    console.log(`✅ Webhook সেট: ${RENDER_URL}/bot${TOKEN}`);
  }).catch(err => console.error("❌ Webhook:", err.message));

  app.post(`/bot${TOKEN}`, (req, res) => {
    bot.processUpdate(req.body);
    res.sendStatus(200);
  });

  // ─── KEYBOARDS ────────────────────────────────────────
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

  function platformMenu(link) {
    return {
      reply_markup: {
        inline_keyboard: [
          [{ text: "🎬 ফ্রি ভিডিও দেখো", url: link }],
          [{ text: "🔴 লাইভ চ্যাটে যোগ দাও", url: CHANNEL }],
          [{ text: "🔙 পিছনে যাও", callback_data: "main_menu" }],
        ],
      },
    };
  }

  const welcomeCaption = `
🔥 *স্বাগতম HotEmpire তে!* 🔥

💋 আমাদের সাথে যোগ দাও এবং উপভোগ করো:

🎬 একচেটিয়া ভিডিও কন্টেন্ট
🔴 লাইভ চ্যাট ও আড্ডা
💃 নতুন কন্টেন্ট প্রতিদিন
🌟 সম্পূর্ণ ফ্রিতে দেখার সুযোগ

👇 *তোমার পছন্দের প্ল্যাটফর্ম বেছে নাও:*
`;

  const platforms = {
    platform_whatsapp: {
      msg: `📱 *WhatsApp এ যোগ দাও!*\n\n🔥 ফ্রিতে ভিডিও দেখো\n💬 লাইভ চ্যাটে অংশ নাও\n🌟 প্রতিদিন নতুন কন্টেন্ট\n\n🔗 নিচের লিংকে ক্লিক করো:`,
      link: `${RENDER_URL}/join/whatsapp`,
    },
    platform_telegram: {
      msg: `✈️ *Telegram এ যোগ দাও!*\n\n🔥 একচেটিয়া কন্টেন্ট\n🔴 লাইভ আড্ডা\n🌟 সম্পূর্ণ ফ্রি\n\n🔗 নিচের লিংকে ক্লিক করো:`,
      link: `${RENDER_URL}/join/telegram`,
    },
    platform_imo: {
      msg: `💬 *IMO তে যোগ দাও!*\n\n🔥 ফ্রি ভিডিও কল\n💃 লাইভ কন্টেন্ট\n🌟 প্রতিদিন আপডেট\n\n🔗 নিচের লিংকে ক্লিক করো:`,
      link: `${RENDER_URL}/join/imo`,
    },
  };

  // ─── /start -- SEND VIDEO FIRST ───────────────────────
  bot.onText(/\/start/, async (msg) => {
    const chatId = msg.chat.id;
    const name = msg.from.first_name || "বন্ধু";

    try {
      // step 1: send welcome video
      await bot.sendVideo(chatId, VIDEO_WELCOME, {
        caption: `🔥 হ্যালো *${name}* 👋\n\nHotEmpire তে স্বাগতম!`,
        parse_mode: "Markdown",
        supports_streaming: true,
      });

      // step 2: send menu after video
      await bot.sendMessage(chatId, welcomeCaption, {
        parse_mode: "Markdown",
        ...mainMenu,
      });
    } catch (err) {
      // fallback to photo if video fails
      try {
        await bot.sendPhoto(
          chatId,
          "https://hc1.checker.in/file2link/photos/file_709362.jpg/file_709362.jpg",
          {
            caption: `হ্যালো *${name}* 👋\n\n${welcomeCaption}`,
            parse_mode: "Markdown",
            ...mainMenu,
          }
        );
      } catch (e) {
        bot.sendMessage(chatId, welcomeCaption, {
          parse_mode: "Markdown",
          ...mainMenu,
        });
      }
    }
  });

  // ─── /menu ────────────────────────────────────────────
  bot.onText(/\/menu/, (msg) => {
    bot.sendMessage(msg.chat.id, welcomeCaption, {
      parse_mode: "Markdown",
      ...mainMenu,
    });
  });

  // ─── /help ────────────────────────────────────────────
  bot.onText(/\/help/, (msg) => {
    bot.sendMessage(
      msg.chat.id,
      `🆘 *সাহায্য*\n\n/start - বট শুরু করো\n/menu - মেইন মেনু\n/help - সাহায্য\n\nমেনু থেকে প্ল্যাটফর্ম বেছে নাও 👇`,
      { parse_mode: "Markdown", ...backMenu }
    );
  });

  // ─── CALLBACKS ────────────────────────────────────────
  bot.on("callback_query", async (query) => {
    const chatId = query.message.chat.id;
    const msgId = query.message.message_id;
    const data = query.data;

    await bot.answerCallbackQuery(query.id).catch(() => {});

    if (data === "main_menu") {
      bot.editMessageText(welcomeCaption, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        ...mainMenu,
      }).catch(() => {});
      return;
    }

    if (platforms[data]) {
      const p = platforms[data];
      bot.editMessageText(p.msg, {
        chat_id: chatId,
        message_id: msgId,
        parse_mode: "Markdown",
        ...platformMenu(p.link),
      }).catch(() => {});
    }
  });

  // ─── UNKNOWN ──────────────────────────────────────────
  bot.on("message", (msg) => {
    if (msg.text && !msg.text.startsWith("/")) {
      bot.sendMessage(
        msg.chat.id,
        "💋 /start লেখো এবং আমাদের সাথে যোগ দাও!",
        { parse_mode: "Markdown" }
      );
    }
  });

  bot.on("polling_error", (err) => console.error("Polling:", err.message));
  bot.on("webhook_error", (err) => console.error("Webhook:", err.message));

  console.log("🤖 HotEmpire Bot চালু হয়েছে!");
});

process.on("uncaughtException", (err) => {
  console.error("uncaughtException:", err.message);
});
process.on("unhandledRejection", (reason) => {
  console.error("unhandledRejection:", reason);
});
