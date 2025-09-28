import fs from "fs";

const statsFile = "./data/comment-stats.json";

// 📦 Загружаем статистику из файла
function loadStats() {
  if (fs.existsSync(statsFile)) {
    try {
      return JSON.parse(fs.readFileSync(statsFile, "utf8"));
    } catch {
      return {};
    }
  }
  return {};
}

// 💾 Сохраняем статистику
function saveStats(stats) {
  fs.writeFileSync(statsFile, JSON.stringify(stats, null, 2));
}

// 🧠 Логика принятия решения
export default function shouldComment(channelId) {
  const stats = loadStats();
  const now = Date.now();

  if (!stats[channelId]) {
    stats[channelId] = {
      lastCommentTime: 0,
      postsSinceLastComment: 0,
    };
  }

  const channel = stats[channelId];
  channel.postsSinceLastComment += 1;

  const hoursPassed = (now - channel.lastCommentTime) / (1000 * 60 * 60);

  let chance = 0.2;

  if (hoursPassed > 8) chance += 0.4;
  if (hoursPassed < 2) chance -= 0.15;
  if (channel.postsSinceLastComment >= 3) chance += 0.2;

  chance += (Math.random() - 0.5) * 0.2;
  chance = Math.min(Math.max(chance, 0), 1);

  const decision = Math.random() < chance;

  if (decision) {
    channel.lastCommentTime = now;
    channel.postsSinceLastComment = 0;
  }

  stats[channelId] = channel;
  saveStats(stats);

  return decision;
}
