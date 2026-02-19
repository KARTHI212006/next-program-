import fs from 'fs';
import path from 'path';

const dataPath = path.resolve('src', 'data', 'gameData.js');
const backupPath = path.resolve('src', 'data', 'gameData.js.bak.fetch50');

console.log('Loading existing games from', dataPath);
const { REAL_GAMES } = await import(`../src/data/gameData.js`);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const TITLES = [
  "Counter-Strike: Global Offensive",
  "Dota 2",
  "Half-Life 2",
  "Portal 2",
  "The Witcher 3: Wild Hunt",
  "Hades",
  "Stardew Valley",
  "Among Us",
  "Celeste",
  "Doom Eternal",
  "Far Cry 6",
  "Assassin's Creed Valhalla",
  "Monster Hunter: World",
  "Sekiro: Shadows Die Twice",
  "Dark Souls III",
  "Elden Ring",
  "Borderlands 3",
  "Apex Legends",
  "Rocket League",
  "Rainbow Six Siege",
  "Team Fortress 2",
  "Left 4 Dead 2",
  "Fallout 4",
  "The Elder Scrolls V: Skyrim Special Edition",
  "Subnautica",
  "No Man's Sky",
  "Control",
  "Hitman 3",
  "Mass Effect Legendary Edition",
  "Dishonored 2",
  "Divinity: Original Sin 2",
  "Hollow Knight",
  "Ori and the Will of the Wisps",
  "Slay the Spire",
  "Terraria",
  "Don't Starve Together",
  "Papers, Please",
  "Metro Exodus",
  "Cities: Skylines",
  "Sid Meier's Civilization VI",
  "Subnautica: Below Zero",
  "Sea of Thieves",
  "Valheim",
  "Phasmophobia",
  "Rust",
  "The Sims 4",
  "Baldur's Gate 3",
  "Cyberpunk 2077"
];

const fetchSteamAppId = async (title) => {
  try {
    const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(title)}&l=en&cc=US`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    const first = (json.items && json.items[0]) || null;
    return first ? first.id : null;
  } catch (err) {
    console.error('search error', err.message || err);
    return null;
  }
};

const fetchAppDetails = async (appId) => {
  try {
    const url = `https://store.steampowered.com/api/appdetails?appids=${appId}&l=en`;
    const res = await fetch(url);
    if (!res.ok) return null;
    const json = await res.json();
    if (!json[appId] || !json[appId].success) return null;
    return json[appId].data;
  } catch (err) {
    console.error('details error', err.message || err);
    return null;
  }
};

const existingTitles = new Set(REAL_GAMES.map(g => (g.title || '').toLowerCase()));
const maxId = REAL_GAMES.reduce((m, g) => Math.max(m, g.id || 0), 0);
let nextId = maxId + 1;

const added = [];
for (const t of TITLES) {
  if (existingTitles.has(t.toLowerCase())) {
    console.log('Skipping already present:', t);
    continue;
  }

  console.log('Searching Steam for:', t);
  const appId = await fetchSteamAppId(t);
  await sleep(250);
  if (!appId) {
    console.log('  -> no Steam appid found, will create minimal entry');
    const seed = t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const game = {
      id: nextId++,
      title: t,
      price: 0,
      originalPrice: 0,
      discount: 0,
      image: `https://picsum.photos/seed/${seed}/800/450`,
      background: `https://picsum.photos/seed/${seed}-bg/1600/900`,
      description: `${t} — description placeholder.`,
      longDescription: `${t} — long description placeholder.`,
      rating: 0,
      ratingCount: 0,
      genre: [],
      developer: '',
      publisher: '',
      releaseDate: '',
      minRequirements: {},
      tags: [],
      screenshots: [],
      videos: [],
      reviews: []
    };
    added.push(game);
    continue;
  }

  console.log('  -> found appid', appId, ', fetching details...');
  const details = await fetchAppDetails(appId);
  await sleep(300);
  if (!details) {
    console.log('  -> no details, adding minimal entry for', t);
    const seed = t.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    added.push({ id: nextId++, title: t, price: 0, originalPrice: 0, discount: 0, image: `https://picsum.photos/seed/${seed}/800/450`, background: `https://picsum.photos/seed/${seed}-bg/1600/900`, description: details?.short_description || '', longDescription: details?.about_the_game || '', rating: 0, ratingCount: 0, genre: [], developer: details?.developer || '', publisher: details?.publishers ? details.publishers[0] : '', releaseDate: details?.release_date?.date || '', minRequirements: details?.pc_requirements?.minimum || {}, tags: (details?.categories || []).map(c => c.description || c.id || '').filter(Boolean), screenshots: details?.screenshots ? details.screenshots.slice(0,3).map(s=>s.path_full) : [], videos: details?.movies ? details.movies.map(m=>m.webm?.['480']?.url || m.thumbnail) : [], reviews: [] });
    continue;
  }

  const priceOverview = details.price_overview || null;
  const price = priceOverview ? (priceOverview.final / 100) : 0;
  const originalPrice = priceOverview ? (priceOverview.initial / 100) : price;
  const discount = priceOverview ? (priceOverview.discount) : 0;

  const game = {
    id: nextId++,
    title: details.name || t,
    price: price,
    originalPrice: originalPrice,
    discount: discount,
    image: details.header_image || `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/header.jpg`,
    background: details.page_background || details.background || `https://cdn.akamai.steamstatic.com/steam/apps/${appId}/page_bg_generated_v6b.jpg`,
    description: details.short_description || '',
    longDescription: details.about_the_game || details.detailed_description || '',
    rating: 0,
    ratingCount: 0,
    genre: (details.genres || []).map(g => g.description || g.genre || g.description),
    developer: (details.developers && details.developers[0]) || (details.developer) || '',
    publisher: (details.publishers && details.publishers[0]) || (details.publisher) || '',
    releaseDate: details.release_date?.date || '',
    minRequirements: details.pc_requirements || {},
    tags: (details.categories || []).map(c => c.description || '').filter(Boolean),
    screenshots: (details.screenshots || []).slice(0,3).map(s => s.path_full),
    videos: (details.movies || []).map(m => m.webm?.['480']?.url || m.webm?.['360']?.url || m.mp4?.['480']?.url || m.thumbnail).filter(Boolean),
    reviews: []
  };

  added.push(game);
}

if (added.length === 0) {
  console.log('No new games were added.');
  process.exit(0);
}

// Merge and write
console.log('Adding', added.length, 'games to', dataPath);
fs.copyFileSync(dataPath, backupPath);

const merged = [...REAL_GAMES, ...added];
const out = `/* Real Game Data - updated by scripts/fetch50.mjs */\nexport const REAL_GAMES = ${JSON.stringify(merged, null, 4)};\n`;
fs.writeFileSync(dataPath, out, 'utf8');

console.log('Updated', dataPath, '(backup at', backupPath, ')');
