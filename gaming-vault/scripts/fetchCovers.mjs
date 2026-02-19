import fs from 'fs';
import path from 'path';

const dataPath = path.resolve('src', 'data', 'gameData.js');
const backupPath = path.resolve('src', 'data', 'gameData.js.bak');

console.log('Loading games from', dataPath);
const { REAL_GAMES } = await import(`../src/data/gameData.js`);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

const fetchSteamAppId = async (title) => {
    try {
        const url = `https://store.steampowered.com/api/storesearch/?term=${encodeURIComponent(title)}&l=en&cc=US`;
        const res = await fetch(url);
        if (!res.ok) return null;
        const json = await res.json();
        const first = (json.items && json.items[0]) || null;
        return first ? first.id : null;
    } catch (err) {
        return null;
    }
};

const updated = [];
for (const g of REAL_GAMES) {
    const game = { ...g };
    const img = game.image;
    const hasImage = !!(img && typeof img === 'string' && img.trim() !== '');
    const isHttp = hasImage && /^https?:\/\//i.test(img);
    const isPlaceholder = hasImage && /picsum|placeholder/i.test(img);
    // Treat non-HTTP or placeholder images as missing so we can replace them
    if (hasImage && isHttp && !isPlaceholder) {
        updated.push(game);
        continue;
    }

    console.log(`Searching Steam for: ${game.title}`);
    const appid = await fetchSteamAppId(game.title);
    if (appid) {
        game.image = `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/header.jpg`;
        game.background = `https://cdn.akamai.steamstatic.com/steam/apps/${appid}/page_bg_generated_v6b.jpg`;
        console.log(`  -> found appid ${appid}`);
    } else {
        // fallback to seeded picsum
        const seed = game.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
        game.image = `https://picsum.photos/seed/${seed}/800/450`;
        console.log('  -> no Steam match, using picsum fallback');
    }
    updated.push(game);
    // be kind to the API
    await sleep(250);
}

// Backup original
fs.copyFileSync(dataPath, backupPath);

const out = `/* Real Game Data - updated by scripts/fetchCovers.mjs */\nexport const REAL_GAMES = ${JSON.stringify(updated, null, 4)};\n`;
fs.writeFileSync(dataPath, out, 'utf8');

console.log('Updated', dataPath, '(backup at', backupPath, ')');
