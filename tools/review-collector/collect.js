// Chrome injects this function without its module scope.
export async function revealOriginals() {
  const title = document.querySelector("h1.DUwDvf")?.textContent || document.title;
  if (!/kyrgyzest\s+tours/i.test(title)) return;
  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
  const clicked = new WeakSet();
  const cards = ".jftiEf[data-review-id], .jJc9Ad[data-review-id], [data-review-id][role=article]";
  for (let pass = 0; pass < 16; pass++) {
    let pending = false;
    for (const card of document.querySelectorAll(cards)) {
      const controls = [...card.querySelectorAll("button, a, [role=button]")].filter(el => el.getClientRects().length);
      const label = el => (el.innerText || el.getAttribute("aria-label") || "").trim();
      const original = controls.find(el => /^(?:(?:посмотреть|показать) оригинал|(?:see|show|view) original)(?:\s|\(|$)/i.test(label(el)));
      const more = controls.find(el => /^(?:ещ[ёе]|читать далее|more|read more)$/i.test(label(el)));
      const action = original || more;
      if (!action) continue;
      pending = true;
      if (clicked.has(action)) continue;
      clicked.add(action);
      action.click();
    }
    if (!pending && pass > 0) break;
    await wait(350);
  }
}

export function collectReviews() {
  const title = document.querySelector("h1.DUwDvf")?.textContent || document.title;
  if (!/kyrgyzest\s+tours/i.test(title)) return null;
  const rows = new Map();
  let skipped = 0;
  for (const card of document.querySelectorAll(".jftiEf[data-review-id], .jJc9Ad[data-review-id], [data-review-id][role=article]")) {
    const id = card.dataset.reviewId;
    const author = (card.querySelector(".d4r55") || card.querySelector(".WNxzHc"))?.textContent
      .replace(/(?:Local Guide\s*·\s*)?\d+ reviews?(?:\s*·\s*\d+ photos?)?\s*$/i, "").trim();
    const stars = card.querySelector(".kvMYJc, [role=img][aria-label*='звезд'], [role=img][aria-label*='star']");
    const rating = Number(stars?.getAttribute("aria-label")?.match(/[1-5]/)?.[0]);
    const body = Array.from(card.querySelectorAll?.(".wiI7pd") || []).find(el => el.getClientRects?.().length)
      || card.querySelector(".MyEned .wiI7pd, .wiI7pd");
    const text = body?.textContent.trim();
    const translated = /(?:посмотреть|показать) оригинал|(?:see|show|view) original/i.test(card.innerText || "");
    if (translated || !id || !author || !rating || !text || card.querySelector('button[data-review-id].w8nwRe[aria-expanded=false]') ||
        (card.querySelector("button.w8nwRe") && /(?:…|\.\.\.)$/.test(text))) {
      skipped++;
      continue;
    }
    const entry = { id, author, rating, text };
    const media = new Map();
    for (const el of card.querySelectorAll?.("img, .Tya61d, [style*='background-image']") || []) {
      const raw = el.currentSrc || el.getAttribute("src") || el.dataset.src ||
        el.style.backgroundImage || getComputedStyle(el).backgroundImage;
      const url = raw?.replace(/^url\(["']?/, "").replace(/["']?\)$/, "");
      if (!/^https:\/\/lh\d+\.googleusercontent\.com\/[\w./=+-]+$/.test(url)) continue;
      const avatar = el.classList.contains("NBa7we") || /\.com\/a(?:-|\/)/.test(url);
      if (!avatar && !el.closest(".Tya61d, [data-photo-index]") && !/\.com\/(grass-cs|p)\//.test(url)) continue;
      media.set(url.replace(/=[^/]*$/, ""), [avatar ? "NBa7we" : "Tya61d", url]);
    }
    if (media.size) entry.media = [...media.values()];
    rows.set(id, entry);
  }
  return { reviews: [...rows.values()], skipped };
}
