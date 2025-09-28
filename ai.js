import https from "https";

async function askAI(basePrompt, ctxText) {
  const prompt = `${basePrompt}\n\n"${ctxText}"`;
  const url = `https://text.pollinations.ai/${encodeURIComponent(prompt)}`;

  return new Promise((resolve) => {
    https
      .get(url, (res) => {
        let data = "";

        res.on("data", (chunk) => (data += chunk));
        res.on("end", () => {
          // Проверяем код ответа
          if (res.statusCode !== 200) {
            console.warn(`⚠️ AI ответил с ошибкой ${res.statusCode}: ${data}`);
            return resolve("Хм"); // ✅ Fallback ответ
          }

          // Безопасно возвращаем текст
          const trimmed = data.trim();
          resolve(trimmed || "Хм");
        });
      })
      .on("error", (err) => {
        console.error("❌ Ошибка при запросе:", err.message);
        resolve("Хм"); // ✅ Fallback при ошибке сети
      });
  });
}

// ✅ Безопасный wrapper
async function safeAskAI(basePrompt, ctxText) {
  try {
    const result = await askAI(basePrompt, ctxText);
    // Иногда AI возвращает JSON или пустые строки — проверим
    if (typeof result === "string" && result.length > 0) return result;
    return "Хм"; // ✅ Fallback
  } catch (err) {
    console.error("❌ Ошибка в safeAskAI:", err);
    return "Хм";
  }
}

export default safeAskAI
