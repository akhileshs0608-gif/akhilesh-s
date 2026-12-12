import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const outDir = path.join(root, 'assets', 'characters');
fs.mkdirSync(outDir, { recursive: true });

// Query official anime portraits directly from Kimetsu no Yaiba Wiki (MediaWiki API)
const PAGES = [
  { key: 'tanjiro', title: 'Tanjiro_Kamado' },
  { key: 'mitsuri', title: 'Mitsuri_Kanroji' },
  { key: 'obanai', title: 'Obanai_Iguro' },
  { key: 'giyu', title: 'Giyu_Tomioka' },
  { key: 'gyomei', title: 'Gyomei_Himejima' },
  { key: 'sanemi', title: 'Sanemi_Shinazugawa' },
  { key: 'kokushibo', title: 'Kokushibo' },
  { key: 'akaza', title: 'Akaza' },
  { key: 'doma', title: 'Doma' },
  { key: 'nakime', title: 'Nakime' },
  { key: 'infinity_castle', title: 'Infinity_Castle' },
];

const titlesParam = PAGES.map((p) => p.title).join('|');
const apiUrl = `https://kimetsu-no-yaiba.fandom.com/api.php?action=query&titles=${encodeURIComponent(
  titlesParam
)}&prop=pageimages&piprop=original|thumbnail&pithumbsize=900&format=json`;

console.log('Querying Kimetsu no Yaiba Wiki API for real character images...');
const res = await fetch(apiUrl, {
  headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) InfinityCastleApp/1.0' },
});
if (!res.ok) throw new Error(`API HTTP ${res.status}`);
const data = await res.json();

const pagesByTitle = new Map();
for (const page of Object.values(data.query.pages || {})) {
  const norm = (page.title || '').replace(/ /g, '_');
  pagesByTitle.set(norm, page);
}

const manifest = {};

for (const item of PAGES) {
  const page = pagesByTitle.get(item.title);
  const imgUrl = page?.thumbnail?.source || page?.original?.source;
  if (!imgUrl) {
    console.warn(`No image URL returned for ${item.title}`);
    continue;
  }

  console.log(`Downloading ${item.key} from ${imgUrl}`);
  const imgRes = await fetch(imgUrl, {
    headers: { 'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64)' },
  });
  if (!imgRes.ok) {
    console.warn(`Failed ${item.key}: HTTP ${imgRes.status}`);
    continue;
  }
  const contentType = imgRes.headers.get('content-type') || '';
  const ext = contentType.includes('webp')
    ? 'webp'
    : contentType.includes('jpeg') || contentType.includes('jpg')
    ? 'jpg'
    : 'png';

  const fileName = `${item.key}.${ext}`;
  const buf = Buffer.from(await imgRes.arrayBuffer());
  fs.writeFileSync(path.join(outDir, fileName), buf);
  manifest[item.key] = {
    file: `./assets/characters/${fileName}`,
    sourceUrl: imgUrl,
    bytes: buf.length,
  };
  console.log(`Saved ${fileName} (${(buf.length / 1024).toFixed(1)} KB)`);
}

fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2));
console.log('Done! Saved manifest.json with', Object.keys(manifest).length, 'images.');
