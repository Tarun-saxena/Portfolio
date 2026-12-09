import { NOTES } from "@/content/notes";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function toRfc2822(dateStr: string): string {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) {
    return new Date("2026-12-01T00:00:00Z").toUTCString();
  }
  return parsed.toUTCString();
}

export async function GET(request: Request) {
  const origin =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "") ||
    new URL(request.url).origin;

  const itemsXml = NOTES.map((note) => {
    const url = `${origin}/notes/${note.slug}`;
    return [
      "    <item>",
      `      <title>${escapeXml(note.title)}</title>`,
      `      <link>${escapeXml(url)}</link>`,
      `      <guid isPermaLink="true">${escapeXml(url)}</guid>`,
      `      <pubDate>${escapeXml(toRfc2822(note.date))}</pubDate>`,
      `      <description>${escapeXml(note.summary)}</description>`,
      "    </item>",
    ].join("\n");
  }).join("\n");

  const rssXml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
    "  <channel>",
    "    <title>Tarun Saxena — Notes</title>",
    `    <link>${escapeXml(`${origin}/notes`)}</link>`,
    "    <description>Field notes on backend systems, queues, databases, and DevOps by Tarun Saxena.</description>",
    "    <language>en-us</language>",
    `    <atom:link href="${escapeXml(`${origin}/rss.xml`)}" rel="self" type="application/rss+xml" />`,
    `    <lastBuildDate>${escapeXml(toRfc2822(NOTES[0]?.date ?? "2026-12-04"))}</lastBuildDate>`,
    itemsXml,
    "  </channel>",
    "</rss>",
  ].join("\n");

  return new Response(rssXml, {
    status: 200,
    headers: {
      "Content-Type": "application/rss+xml; charset=utf-8",
      "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
    },
  });
}
