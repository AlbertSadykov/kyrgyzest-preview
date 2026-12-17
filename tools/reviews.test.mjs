import test from "node:test";
import assert from "node:assert/strict";
import { aggregate } from "./import-reviews.mjs";
import { collectReviews, revealOriginals } from "./review-collector/collect.js";

const company = "Kyrgyzest Tours";
test("open original, expand text, leave translation toggle alone", async t => {
  const steps = ["Посмотреть оригинал (английский)", "Ещё", "Показать перевод"];
  const card = { querySelectorAll: () => [{
    innerText: steps[0], getClientRects: () => [1], click: () => steps.shift(),
  }] };
  globalThis.document = { title: company, querySelector: () => null, querySelectorAll: () => [card] };
  t.after(() => { delete globalThis.document; });
  await revealOriginals();
  assert.deepEqual(steps, ["Показать перевод"]);
});
const row = { id: "a", author: "Test", rating: 3, text: "Test only" };
test("keep local images on repeated text imports and reject external paths", () => {
  const avatar = "a".repeat(24) + ".png";
  const original = { ...row, avatar, photos: ["b".repeat(24) + ".jpg"] };
  assert.deepEqual(aggregate([original], [{ company, reviews: [row] }]), [original]);
  assert.throws(() => aggregate([], [{ company, reviews: [{ ...row, avatar: "../outside" }] }]));
});
test("merge exports, update edits, retain missing rows, discard unrelated fields", () => {
  const edited = { ...row, text: "Updated" };
  const other = { ...row, id: "b" };
  const batch = { company, reviews: [{ ...edited, extra: "omit" }] };
  assert.deepEqual(aggregate([row, other], [batch, batch]), [edited, other]);
});
test("reject malformed exports and other companies", () => {
  assert.throws(() => aggregate([], [{ company: "Other", reviews: [row] }]));
  for (const rating of [0, 6, 1.2, "5"]) {
    assert.throws(() => aggregate([], [{ company, reviews: [{ ...row, rating }] }]));
  }
});
test("collector checks title and skips duplicate or empty cards", t => {
  const card = {
    dataset: { reviewId: "a" },
    querySelector(selector) {
      if (selector.includes("d4r55")) return { textContent: row.author };
      if (selector.includes("kvMYJc")) return { getAttribute: () => "3 звезды" };
      if (selector.includes("wiI7pd")) return { textContent: row.text };
    },
  };
  globalThis.document = {
    title: company, querySelector: () => null,
    querySelectorAll: () => [card, card, { ...card, dataset: {} }],
  };
  t.after(() => { delete globalThis.document; });
  assert.deepEqual(collectReviews(), { reviews: [row], skipped: 1 });
  const avatar = "https://lh3.googleusercontent.com/a/example=w36";
  const photo = "https://lh3.googleusercontent.com/grass-cs/example=w300-h225-p-k-no";
  const element = { classList: { contains: () => false }, closest: () => null,
    getAttribute: () => null, dataset: {}, style: { backgroundImage: 'url("' + photo + '")' } };
  card.querySelectorAll = () => [{ ...element, currentSrc: avatar }, element, element];
  assert.deepEqual(collectReviews().reviews[0].media, [["NBa7we", avatar], ["Tya61d", photo]]);
  document.title = "Other";
  assert.equal(collectReviews(), null);
});
