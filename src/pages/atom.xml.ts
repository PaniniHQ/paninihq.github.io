import type { APIContext } from 'astro';
import { getCollection } from 'astro:content';

function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export async function GET(context: APIContext) {
  const site = context.site ?? new URL('https://paninihq.com');
  const siteUrl = new URL('/', site).href;
  const feedUrl = new URL('/atom.xml', site).href;

  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort(
    (a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf(),
  );

  const updated = (posts[0]?.data.pubDate ?? new Date()).toISOString();

  const entries = posts
    .map((post) => {
      const postUrl = new URL(`/blog/${post.id}/`, site).href;
      const published = post.data.pubDate.toISOString();
      return [
        '  <entry>',
        `    <title>${escapeXml(post.data.title)}</title>`,
        `    <link href="${escapeXml(postUrl)}" rel="alternate" type="text/html" />`,
        `    <id>${escapeXml(postUrl)}</id>`,
        `    <published>${published}</published>`,
        `    <updated>${published}</updated>`,
        '    <author><name>Panini</name></author>',
        `    <summary>${escapeXml(post.data.description)}</summary>`,
        '  </entry>',
      ].join('\n');
    })
    .join('\n');

  const xml = [
    '<?xml version="1.0" encoding="utf-8"?>',
    '<feed xmlns="http://www.w3.org/2005/Atom">',
    '  <title>Panini</title>',
    '  <subtitle>Notes from our experiments, product updates, and releases.</subtitle>',
    `  <link href="${escapeXml(feedUrl)}" rel="self" type="application/atom+xml" />`,
    `  <link href="${escapeXml(siteUrl)}" rel="alternate" type="text/html" />`,
    `  <id>${escapeXml(siteUrl)}</id>`,
    `  <updated>${updated}</updated>`,
    entries,
    '</feed>',
    '',
  ].join('\n');

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/atom+xml; charset=utf-8',
    },
  });
}
