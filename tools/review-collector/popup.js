import { collectReviews, revealOriginals } from "./collect.js";

const status = document.querySelector("#status");
const button = document.querySelector("button");
function renderReview(review) {
  const li = document.createElement("li");
  const header = document.createElement("header");
  const name = document.createElement("strong");
  name.textContent = `${review.author} · ${review.rating} ★`;
  const initial = document.createElement("span");
  initial.className = "avatar";
  initial.textContent = review.author[0].toUpperCase();
  header.append(initial, name);
  const text = document.createElement("p");
  text.textContent = review.text;
  const photos = document.createElement("div");
  photos.className = "photos";
  for (const [type, url] of review.media || []) {
    const img = document.createElement("img");
    img.referrerPolicy = "no-referrer";
    if (type === "NBa7we") {
      img.className = "avatar";
      img.alt = review.author;
      img.onerror = () => img.replaceWith(initial);
      initial.replaceWith(img);
    } else {
      img.alt = "Фото к отзыву";
      img.onerror = () => { img.alt = "Нет превью"; };
      photos.append(img);
    }
    img.src = url;
  }
  li.append(header, text, photos);
  return li;
}
async function preview() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!/^https:\/\/(?:www\.|maps\.)?google\.(?:com|kg)\/maps(?:[/?]|$)/.test(tab?.url)) {
    status.textContent = "Нужна публичная страница Google Maps. Ссылка выше.";
    return;
  }
  status.textContent = "Открываем оригиналы и полные тексты…";
  await chrome.scripting.executeScript({ target: { tabId: tab.id }, func: revealOriginals });
  const [{ result }] = await chrome.scripting.executeScript({
    target: { tabId: tab.id }, func: collectReviews,
  });
  if (!result) {
    status.textContent = "Не удалось подтвердить название Kyrgyzest Tours.";
    return;
  }
  const { reviews, skipped } = result;
  const media = reviews.flatMap(review => review.media || []);
  const avatars = media.filter(([type]) => type === "NBa7we").length;
  status.textContent = reviews.length
    ? `Отзывов ${reviews.length} · Аватаров ${avatars} · Фото ${media.length - avatars} · Пропущено ${skipped}`
    : "Нет доступных текстов. Проверьте вкладку отзывов и раскройте «Ещё». Если это не помогло, разметка Google могла измениться.";
  if (!reviews.length) return;
  document.querySelector("ol").replaceChildren(...reviews.map(renderReview));
  button.hidden = false;
  button.onclick = () => {
    const link = document.createElement("a");
    const data = JSON.stringify({ company: "Kyrgyzest Tours", reviews }, null, 2);
    link.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
    link.download = "kyrgyzest-reviews.json";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
}
preview().catch(() => { status.textContent = "Не удалось прочитать вкладку. Откройте Google Maps и повторите."; });
