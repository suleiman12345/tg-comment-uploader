import fs from "fs";
import input from "input";
import { TelegramClient } from "telegram";
import { StringSession } from "telegram/sessions/index.js";
import { NewMessage } from "telegram/events/index.js";
import { Api } from "telegram";

import getRandReply from "./messages.js";
import { randomDelay, safe } from "./utils.js";
import shouldComment from "./comment-decider.js";
import { config } from "./config.js";

const { apiId, apiHash, sessionFile } = config;

let sessionString = fs.existsSync(sessionFile)
  ? fs.readFileSync(sessionFile, "utf8")
  : "";

const client = new TelegramClient(
  new StringSession(sessionString),
  apiId,
  apiHash,
  {
    connectionRetries: 3,
  }
);

await client.start({
  phoneNumber: async () => await input.text("Введите номер: "),
  password: async () => await input.text("Введите пароль (если есть): "),
  phoneCode: async () => await input.text("Введите код из Telegram: "),
  onError: (err) => console.error("Ошибка:", err),
});

fs.writeFileSync(sessionFile, client.session.save());
console.log("✅ Клиент запущен. Ждём новые посты...");

client.addEventHandler(
  safe(async (event) => {
    const msg = event.message;

    if (!msg) return;
    if (msg.isGroup) return;
    if (!msg.chat) {
      console.log("⚠️ msg.chat не определён, пропускаем");
      return;
    }
    if (msg.service || msg.editDate) {
      console.log("⚙️ Служебное или пересланное сообщение, пропускаем");
      return;
    }
    if (!msg.date || Date.now() / 1000 - msg.date > 180) {
      console.log("⏸ Старое сообщение, пропускаем");
      return;
    }
    if (!shouldComment(msg.chatId.value.toString())) {
      console.log("⏸ Пропускаем коммент под постом", msg.id);
      return;
    }

    try {
      console.log(
        "📮 Пост из канала:",
        msg.chat?.title ?? msg.chatId.value + ". ",
        "ID:",
        msg.id
      );

      // 1. Получаем сообщение обсуждения
      const discussion = await client.invoke(
        new Api.messages.GetDiscussionMessage({
          peer: msg.chatId,
          msgId: msg.id,
        })
      );

      const discussionMessage = discussion.messages?.[0];
      const discussionChat = discussion.chats?.[0];

      if (!discussionMessage || !discussionChat) {
        console.log(
          "⚠️ Не удалось найти сообщение обсуждения канала:",
          msg.chat?.title ?? msg.chatId.value
        );
        return;
      }

      const discussionChatId = discussionChat.id;
      const discussionMsgId = discussionMessage.id;

      console.log(
        `💬 Обсуждение канала: "${
          msg.chat?.title ?? msg.chatId.value
        } найдено.`,
        "messageId:",
        discussionMsgId
      );

      // 2. Отправляем reply с указанием topMsgId с задержкой
      await randomDelay(2, 5);
      await client.invoke(
        new Api.messages.SendMessage({
          peer: discussionChatId,
          message: getRandReply(),
          replyTo: new Api.InputReplyToMessage({
            replyToMsgId: discussionMsgId,
            topMsgId: msg.id, // 🔑 ID поста из канала
          }),
          randomId: BigInt(Date.now()),
        })
      );

      console.log(
        "✅ Комментарий успешно отправлен в ветку поста! Канала: ",
        msg.chat?.title ?? msg.chatId.value
      );
    } catch (err) {
      console.error("❌ Ошибка при отправке комментария:", err.message);
    }
  }),
  new NewMessage({})
);
