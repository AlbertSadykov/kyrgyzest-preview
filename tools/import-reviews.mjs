import { readFileSync, writeFileSync, renameSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function aggregate(previous, batches) {
  const rows = new Map();
  for (const { company, reviews } of [{ company: "Kyrgyzest Tours", reviews: previous }, ...batches]) {
    if (company !== "Kyrgyzest Tours" || !Array.isArray(reviews)) {
      throw new Error("Expected a Kyrgyzest Tours export");
    }
    for (const row of reviews) {
      const { id, author, rating, text } = row;
      if (![id, author, text].every(value => typeof value === "string" && value.trim()) ||
          !Number.isInteger(rating) || rating < 1 || rating > 5) {
        throw new Error("Invalid review. Check the ID, name, rating and text.");
      }
      const old = rows.get(id.trim());
      const avatar = row.avatar ?? old?.avatar;
      const photos = row.photos ?? old?.photos ?? [];
      if (!Array.isArray(photos) || [...photos, ...(avatar ? [avatar] : [])].some(
        name => typeof name !== "string" || !/^[a-f0-9]{24}\.(jpg|png)$/.test(name)
      )) throw new Error("Invalid review image");
      const entry = { id: id.trim(), author: author.trim(), rating, text: text.trim() };
      if (avatar) entry.avatar = avatar;
      if (photos.length) entry.photos = [...new Set(photos)];
      rows.set(id.trim(), entry);
    }
  }
  return [...rows.values()];
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const paths = process.argv.slice(2);
  if (!paths.length) throw new Error('Usage: npm run reviews:import -- "path/to/kyrgyzest-reviews.json"');
  const read = path => JSON.parse(readFileSync(path, "utf8").replace(/^\uFEFF/, ""));
  const target = fileURLToPath(new URL("../src/data/googleReviews.json", import.meta.url));
  const previous = read(target);
  const next = aggregate(previous, paths.map(read));
  writeFileSync(target + ".tmp", JSON.stringify(next, null, 2) + "\n");
  renameSync(target + ".tmp", target);
  console.log(`Google reviews: ${next.length} total, ${next.length - previous.length} added.`);
}
