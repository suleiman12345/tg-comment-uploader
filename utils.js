function randomDelay(minSec = 61, maxSec = 90) {
  const ms =
    (Math.floor(Math.random() * (maxSec - minSec + 1)) + minSec) * 1000;
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * @template {(...args: any[]) => any} T
 * @param {T} fn - исходная функция
 * @returns {T} - обёрнутая функция с сохранением сигнатуры
 */
function safe(fn) {
  return /** @type {T} */ (async (...args) => {
    try {
      return await fn(...args);
    } catch (err) {
      console.error("❌ Ошибка:", err);
    }
  });
}

export { randomDelay, safe };
