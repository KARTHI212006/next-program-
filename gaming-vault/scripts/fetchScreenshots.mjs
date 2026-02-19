import fs from 'fs';
import path from 'path';

const dataPath = path.resolve('src', 'data', 'gameData.js');
const backupPath = path.resolve('src', 'data', 'gameData.js.bak2');

console.log('Loading games from', dataPath);
const { REAL_GAMES } = await import(`../src/data/gameData.js`);

const sleep = (ms) => new Promise(r => setTimeout(r, ms));

// Extract app ID from image URL
const getAppId = (imageUrl) => {
  const match = imageUrl.match(/\/apps\/(\d+)\//);
  return match ? match[1] : null;
};

// Fetch screenshots from Steam API
const fetchScreenshotsFromSteam = async (appId) => {
  try {
    const url = `https://store.steampowered.com/api/appdetails?appids=${appId}`;
    const res = await fetch(url);
    if (!res.ok) return [];
    
    const json = await res.json();
    if (!json[appId] || !json[appId].success) return [];
    
    const data = json[appId].data;
    if (!data.screenshots || data.screenshots.length === 0) return [];
    
    // Return first 3 screenshot URLs
    return data.screenshots.slice(0, 3).map(ss => ss.path_full);
  } catch (err) {
    console.error(`Failed to fetch screenshots for app ${appId}:`, err.message);
    return [];
  }
};

const updated = [];
for (const g of REAL_GAMES) {
  const game = { ...g };
  const appId = getAppId(game.image);
  
  if (appId) {
    console.log(`Fetching screenshots for ${game.title} (appid: ${appId})`);
    const screenshots = await fetchScreenshotsFromSteam(appId);
    
    if (screenshots.length > 0) {
      game.screenshots = screenshots;
      console.log(`  -> got ${screenshots.length} screenshot(s)`);
    } else {
      console.log('  -> no screenshots found, keeping existing');
    }
  } else {
    console.log(`Skipping ${game.title} (no appid found)`);
  }
  
  updated.push(game);
  await sleep(300);
}

// Backup current
fs.copyFileSync(dataPath, backupPath);

const out = `/* Real Game Data - updated by scripts/fetchScreenshots.mjs */\nexport const REAL_GAMES = ${JSON.stringify(updated, null, 4)};\n`;
fs.writeFileSync(dataPath, out, 'utf8');

console.log('Updated', dataPath, '(backup at', backupPath, ')');
