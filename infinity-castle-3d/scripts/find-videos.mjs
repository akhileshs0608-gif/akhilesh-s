const QUERIES = [
  { key: 'shinobu_doma', q: 'Crunchyroll Demon Slayer Infinity Castle Shinobu Doma' },
  { key: 'zenitsu_kaigaku', q: 'Crunchyroll Demon Slayer Infinity Castle Zenitsu Kaigaku' },
  { key: 'muzan_castle', q: 'Crunchyroll Demon Slayer Muzan Infinity Castle' },
];

async function findOfficial(query) {
  const url = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
  const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
  const html = await res.text();
  const matches = [...html.matchAll(/"videoId":"([a-zA-Z0-9_-]{11})"/g)].map((m) => m[1]);
  const unique = [...new Set(matches)].slice(0, 10);

  for (const id of unique) {
    try {
      const oRes = await fetch(
        `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${id}&format=json`
      );
      if (!oRes.ok) continue;
      const meta = await oRes.json();
      const author = (meta.author_name || '').toLowerCase();
      const title = meta.title || '';
      if (title.includes('#shorts') || title.includes('#short')) continue;
      if (author.includes('crunchyroll') || author.includes('aniplex') || author.includes('sony pictures')) {
        return { id, title, author: meta.author_name };
      }
    } catch (_) {}
  }
  return null;
}

for (const item of QUERIES) {
  const found = await findOfficial(item.q);
  console.log(item.key, '=>', found ? `${found.id} | ${found.author} | ${found.title}` : 'NONE');
}
