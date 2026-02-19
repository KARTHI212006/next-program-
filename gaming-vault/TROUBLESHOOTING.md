/**
 * TROUBLESHOOTING CHECKLIST
 * Common issues and solutions
 */

# Troubleshooting Guide

## 🔴 Common Issues and Solutions

### Issue 1: App Won't Start
**Problem**: `npm run dev` fails or shows errors

**Symptoms**:
- Terminal shows "command not found"
- Port 5173 already in use
- Module not found errors

**Solutions**:

```bash
# Solution 1: Install dependencies
npm install

# Solution 2: Clear cache and reinstall
rm -r node_modules
npm install

# Solution 3: Use different port
npm run dev -- --port 3000

# Solution 4: Kill process on port 5173
# Windows PowerShell:
Get-Process | Where-Object {$_.Port -eq 5173} | Stop-Process -Force

# Or Windows Command Prompt:
netstat -ano | findstr :5173
taskkill /PID <PID> /F
```

**Test**: `npm run dev` should show "VITE v7.3.1" and port number

---

### Issue 2: Games Not Displaying

**Problem**: Store page shows but no games or blank cards

**Symptoms**:
- Store page loads but empty
- Console errors about undefined games
- Network tab shows 404 errors

**Solutions**:

```bash
# Check 1: Verify gameData.js exists
ls -la src/data/gameData.js  # Mac/Linux
dir src\data\gameData.js     # Windows

# Check 2: Verify imports in gameService.js
# Should have: import { REAL_GAMES } from '../data/gameData.js';

# Check 3: Check browser console
# Open DevTools (F12) > Console tab
# Should NOT show import errors

# Check 4: Verify games are loading
# In console, run:
fetch('src/data/gameData.js')
    .then(r => r.json())
    .then(data => console.log(data));
```

**Test**: Reload page, should see 8 games immediately

---

### Issue 3: Images Not Loading

**Problem**: Game images show as broken/404

**Symptoms**:
- Games appear but with broken image icons
- Network tab shows failed requests to steamcdn
- ALT text displays instead of images

**Solutions**:

```bash
# Check 1: Verify image URLs are valid
# Open gameData.js and check image URLs
# They should start with: https://steamcdn-a.akamaihd.net

# Check 2: Check internet connection
# Try visiting one image URL directly in browser

# Check 3: If using Supabase, verify bucket
# In Supabase Dashboard:
# - Storage > game-images bucket should exist
# - Or images should be from external CDN (Steam)

# Check 4: Clear browser cache
# Press Ctrl+Shift+Delete (Windows) or Cmd+Shift+Delete (Mac)
```

**Test**: Refresh page, images should load within 2 seconds

---

### Issue 4: Buttons Not Working

**Problem**: Buy, Add to Cart, Wishlist buttons don't respond

**Symptoms**:
- Click button, nothing happens
- No console errors
- No alerts or notifications

**Solutions**:

```bash
# Check 1: Verify onClick handlers exist
# In browser DevTools > Console:
typeof handleBuy  // should be 'function'
typeof handleAddToCart  // should be 'function'

# Check 2: Check for JavaScript errors
# DevTools > Console tab
# Should show no red errors

# Check 3: Verify state updates
# Add temporary console.log in button handlers
# Check if state is changing

# Check 4: Test localStorage access
# In console:
localStorage.setItem('test', 'working');
console.log(localStorage.getItem('test'));  // Should print 'working'
```

**Test**: Click Buy button, should show "Game added to your library!" alert

---

### Issue 5: localStorage Not Persisting

**Problem**: Cart/Library/Wishlist clear after page refresh

**Symptoms**:
- Add game to cart
- Refresh page
- Cart is empty
- Console shows storage errors

**Solutions**:

```bash
# Check 1: Enable localStorage
# In private/incognito mode, localStorage is disabled
# Use normal browsing mode instead

# Check 2: Check browser storage limit
# If > 5MB data, may fail
# Clear old data:
localStorage.clear();

# Check 3: Check for mixed HTTP/HTTPS
# All requests should be same protocol
# Check browser address bar: http:// or https://

# Check 4: Verify storage keys
# In console:
Object.keys(localStorage);  // Should show gaming-vault-* keys
```

**Test**: Add item, refresh page (not close tab), item should persist

---

### Issue 6: Supabase Connection Failed

**Problem**: Can't connect to Supabase database

**Symptoms**:
- Console shows "Failed to connect"
- Database features don't work
- Using fallback data instead
- CORS errors in network tab

**Solutions**:

```bash
# Check 1: Verify .env.local exists
ls -la .env.local  # Mac/Linux
dir .env.local     # Windows

# Should contain:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key

# Check 2: Restart dev server after .env changes
# Kill current: Ctrl+C
# Restart: npm run dev

# Check 3: Verify credentials are correct
# Go to https://app.supabase.com
# Project Settings > API > Copy values exactly

# Check 4: Check Supabase project status
# In Supabase Dashboard:
# - Project should be "Active"
# - Database should be "Running"

# Check 5: Verify CORS policy
# In Supabase > Authentication > URL Configuration
# Add your domain: http://localhost:5173
```

**Console Test**:
```javascript
// Check if Supabase is defined:
console.log(window.supabase);  // Should not be undefined

// Try connection:
supabase.from('games').select('*').limit(1)
    .then(r => console.log('DB Connected!', r))
    .catch(e => console.error('DB Error:', e));
```

**Test**: If configured, games should load from database. If not, fallback to real data works fine.

---

### Issue 7: Game Details Page Blank

**Problem**: Clicking a game shows blank/loading indefinitely

**Symptoms**:
- Game details page loads but empty
- Loading spinner never stops
- URL shows game/:id but no content

**Solutions**:

```bash
# Check 1: Game ID format
# URL should look like: /game/1
# Check console for ID parsing errors

# Check 2: Verify game exists
# In gameData.js, check if game with that ID exists
# IDs should be: 1, 2, 3, 4, 5, 6, 7, 8

# Check 3: Check network requests
# DevTools > Network tab
# Look for failed requests to /game/:id

# Check 4: Verify GameDetails.jsx exists
ls -la src/pages/GameDetails.jsx
```

**Test**: Click Store > Click a game > Details should load within 2 seconds

---

### Issue 8: Responsive Design Broken

**Problem**: Mobile layout doesn't work properly

**Symptoms**:
- On phone: layout is zoomed out/unreadable
- Text overlaps images
- Buttons too small
- Horizontal scrolling appears

**Solutions**:

```bash
# Check 1: Verify viewport meta tag
# In index.html, should have:
<meta name="viewport" content="width=device-width, initial-scale=1.0">

# Check 2: Check media queries
# In CSS files, should have breakpoints:
@media (max-width: 640px) { /* mobile */ }
@media (max-width: 1024px) { /* tablet */ }

# Check 3: Test with DevTools
# F12 > Toggle Device Toolbar (Ctrl+Shift+M)
# Select iPhone/iPad/Android models

# Check 4: Check image sizes
# Images in GameDetails.jsx should use:
className="w-full h-auto"  // responsive
// NOT fixed pixel widths
```

**Test**: Open DevTools > Responsive mode > iPhone 12 > Should be readable

---

### Issue 9: Styling/CSS Not Applied

**Problem**: Page looks unstyled or broken layout

**Symptoms**:
- No colors or styling
- Layout is messy
- Components not aligned
- No animations/transitions

**Solutions**:

```bash
# Check 1: Verify CSS file imports
# In main.jsx should have:
import './index.css'

# In App.jsx should have:
CSS imports or className references

# Check 2: Check file structure
ls -la src/styles/
# Should contain: main.css, variables.css, glass.css

# Check 3: Clear cache
# DevTools > Application > Clear Site Data
# Or: Ctrl+Shift+Delete

# Check 4: Hard refresh
# Windows: Ctrl+Shift+R
# Mac: Cmd+Shift+R

# Check 5: Rebuild
npm run build
npm run dev
```

**Test**: Page should have colors, proper spacing, animations

---

### Issue 10: Character Encoding Issues

**Problem**: Special characters appear garbled

**Symptoms**:
- Game titles show ??? or weird symbols
- Description text corrupted
- Accents not displaying

**Solutions**:

```bash
# Check 1: Verify file encoding
# Files should be saved as UTF-8
# In VS Code: Bottom right > UTF-8

# Check 2: Verify HTML meta charset
# In index.html:
<meta charset="UTF-8">

# Check 3: Verify JavaScript encoding
// gameData.js should have UTF-8 encoding
// Top of file add:
// -*- coding: utf-8 -*-
```

**Test**: Game titles should display correctly with proper characters

---

## 🟡 Advanced Issues

### Issue 11: Performance Issues

**Problem**: App is slow, sluggish, crashes

**Solutions**:

```bash
# Check 1: Monitor performance
# DevTools > Performance > Record > Reload

# Check 2: Check for memory leaks
# DevTools > Memory > Take heap snapshots

# Check 3: Reduce image sizes
# Images should be < 500KB each
# Use: https://imagecompressor.com/

# Check 4: Enable code splitting
# In vite.config.js:
export default {
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          'game-data': ['src/data/gameData.js'],
        }
      }
    }
  }
}

# Check 5: Check bundle size
npm run build
# Should see bundle size report
```

---

### Issue 12: State Management Conflicts

**Problem**: Data changes not reflecting in UI

**Solutions**:

```bash
# Check 1: Verify useState hooks
// In component:
const [games, setGames] = useState([]);

# Check 2: Verify dependency arrays
// useEffect should track dependencies:
useEffect(() => {
  loadGames();
}, [gameId]);  // Add dependencies!

# Check 3: Use React DevTools
// Install React Developer Tools extension
// Check component state in DevTools
```

---

### Issue 13: CORS Errors

**Problem**: "Access to ... blocked by CORS policy"

**Solutions**:

```bash
# Check 1: If using Supabase:
// Make sure API key is public (anon key)
// Not the service role key

# Check 2: Supabase URL Config:
// Settings > API > Allowed origins
// Add: http://localhost:5173

# Check 3: Development proxy:
// In vite.config.js, add proxy:
server: {
  proxy: {
    '/api': {
      target: 'https://your-supabase-url.supabase.co',
      changeOrigin: true
    }
  }
}
```

---

## 📋 Diagnostic Checklist

Run these checks in order:

```javascript
// 1. Environment
console.log('Node version:', process.version);
console.log('npm version:', npm -v);

// 2. Dependencies
console.log('React loaded:', typeof React);
console.log('Router loaded:', typeof Router);

// 3. Data
console.log('Games available:', typeof REAL_GAMES);
console.log('Game count:', REAL_GAMES?.length);

// 4. Storage
console.log('localStorage:', typeof localStorage);
console.log('Saved items:', Object.keys(localStorage));

// 5. Database
console.log('Supabase:', typeof supabase);
console.log('Connected:', !!supabase?.auth);

// 6. Performance
console.log('DOM elements:', document.querySelectorAll('*').length);
console.log('Active listeners:', getEventListeners(window).length);
```

---

## 🆘 If All Else Fails

**Complete Reset**:

```bash
# 1. Kill dev server
# Ctrl+C in terminal

# 2. Clean install
rm -rf node_modules
rm package-lock.json
npm install

# 3. Clear cache
rm -rf .vite
rm -rf dist

# 4. Restart
npm run dev
```

**Check Files Exist**:

```bash
# Verify all critical files
ls -la src/data/gameData.js
ls -la src/services/gameService.js
ls -la src/pages/GameDetails.jsx
ls -la .env.local
ls -la package.json
```

**Browser Console Export**:

```javascript
// Save all console logs to file
const logs = [];
const originalLog = console.log;
console.log = function(...args) {
    logs.push(args);
    originalLog(...args);
};
// Do your testing...
// Then:
copy(JSON.stringify(logs, null, 2));
// Paste in ERRORS.txt
```

---

## 📞 Contact Support

If issues persist:

1. **Check error messages** - Copy exact error text
2. **Describe steps** - How to reproduce issue
3. **Provide system info** - OS, browser, Node version
4. **Attach logs** - Console errors and network tab errors
5. **Share code** - Relevant code snippets (if applicable)

---

## ✅ Verification Checklist

After fixing issues, verify:

- [ ] `npm run dev` starts without errors
- [ ] App loads at http://localhost:5173
- [ ] 8 games display on Store page
- [ ] Images load from Steam CDN
- [ ] Game details page loads
- [ ] All 5 buttons work (Buy, Cart, Wishlist, Share, Remove)
- [ ] localStorage persists data after refresh
- [ ] Console has no red errors
- [ ] Responsive design works on mobile
- [ ] No CORS errors in Network tab

**Once all verified: ✅ Ready for production!**

