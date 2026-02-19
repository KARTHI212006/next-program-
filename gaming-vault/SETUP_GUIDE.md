# Gaming Vault - Setup & Integration Guide

## 🎮 Project Overview

Gaming Vault is an elegant gaming platform similar to Steam and Epic Games Store, featuring:
- ✅ Real AAA & Indie game data
- ✅ Full shopping cart & library management
- ✅ User authentication & profiles
- ✅ Game ratings & reviews system
- ✅ Wishlist functionality
- ✅ Database integration with Supabase
- ✅ Responsive design

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Set Up Supabase Database

#### Step 1: Create Supabase Project
- Go to [supabase.com](https://supabase.com)
- Sign up or log in
- Click "New Project"
- Fill in project name and password
- Wait for project initialization

#### Step 2: Get API Credentials
- In Supabase Dashboard, go to **Settings > API**
- Copy your **Project URL** (VITE_SUPABASE_URL)
- Copy your **anon public** key (VITE_SUPABASE_ANON_KEY)

#### Step 3: Create Environment File
```bash
# Copy the example file
cp .env.local.example .env.local

# Edit .env.local and add your Supabase credentials:
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your_anon_key_here
```

#### Step 4: Set Up Database Tables
- Go to Supabase Dashboard → **SQL Editor**
- Click **New Query**
- Copy content from `DATABASE_SETUP.sql`
- Paste into the query editor
- Click **Run** (execute each statement individually)

Or use the quick setup from Supabase:
1. Go to **Authentication** → Enable Email/Password
2. Go to **Storage** → Create bucket "game-images"
3. Go to **Storage** → Create bucket "game-videos"

### 3. Run the Development Server
```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## 📊 Database Schema

### Games Table
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT | Primary key |
| title | TEXT | Game title |
| description | TEXT | Short description |
| long_description | TEXT | Full description |
| price | DECIMAL | Current price |
| original_price | DECIMAL | Original price (for discounts) |
| discount | SMALLINT | Discount percentage (0-100) |
| image | TEXT | Main game image URL |
| background | TEXT | Background/hero image URL |
| rating | DECIMAL | Average rating (0-5) |
| rating_count | INTEGER | Number of reviews |
| genre | TEXT[] | Array of genres |
| developer | TEXT | Developer name |
| publisher | TEXT | Publisher name |
| release_date | DATE | Release date |
| tags | TEXT[] | Game tags/categories |
| screenshots | TEXT[] | Array of screenshot URLs |
| videos | TEXT[] | Array of video URLs |
| min_requirements | JSONB | System requirements |

### Library Items Table
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT | Primary key |
| user_id | UUID | User ID (from auth) |
| game_id | BIGINT | Game ID |
| purchased_at | TIMESTAMP | Purchase date |
| purchase_price | DECIMAL | Price paid |

### Reviews Table
| Column | Type | Description |
|--------|------|-------------|
| id | BIGINT | Primary key |
| user_id | UUID | User who wrote review |
| game_id | BIGINT | Game being reviewed |
| rating | SMALLINT | Rating (1-5) |
| review_text | TEXT | Review content |
| created_at | TIMESTAMP | Creation date |

### Orders Table (Future)
| Column | Type | Description |
|--------|------|-------------|
| id | UUID | Primary key |
| user_id | UUID | User ID |
| total_amount | DECIMAL | Total order amount |
| status | TEXT | Order status |
| created_at | TIMESTAMP | Order date |

---

## 🎯 Features & How They Work

### Real Game Data
All games are populated from `/src/data/gameData.js` with real Steam game information including:
- Actual game images from Steam CDN
- Real prices and discounts
- Authentic descriptions & specs
- System requirements
- Screenshots and videos

### Shopping Features
- **Add to Cart**: Click "Add to Cart" button on game details
- **Buy Now**: Instantly adds game to library
- **Wishlist**: Save games for later
- **Remove**: Remove from library or cart

### User Features
- **Library**: View all purchased games
- **Reviews & Ratings**: Rate and review games (1-5 stars)
- **Wishlist**: Track games you want to buy
- **Cart**: Maintain shopping cart (localStorage → database)

### All Buttons Now Working!
✅ Buy Now - Adds to library
✅ Add to Cart - Stores in cart
✅ Wishlist - Saves for later
✅ Share - Copies game link
✅ Remove - Takes from library
✅ Back - Returns to store

---

## 📝 File Structure

```
gaming-vault/
├── src/
│   ├── pages/
│   │   ├── Store.jsx          (Main game store)
│   │   ├── GameDetails.jsx    (Game detail page)
│   │   └── Library.jsx        (User's game library)
│   │
│   ├── components/
│   │   ├── Navbar.jsx         (Navigation)
│   │   ├── Hero.jsx           (Hero section)
│   │   └── ...other components
│   │
│   ├── services/
│   │   └── gameService.js     (API calls, database)
│   │
│   ├── data/
│   │   └── gameData.js        (Real game data - 8+ games)
│   │
│   ├── lib/
│   │   └── supabase.js        (Supabase config)
│   │
│   └── styles/
│       ├── main.css
│       └── glass.css
│
├── DATABASE_SETUP.sql         (Database schema)
├── .env.local.example         (Environment template)
└── package.json
```

---

## 🔐 Row Level Security (RLS)

All tables have RLS enabled for security:
- Users can only see their own library
- Users can only see their own orders
- Reviews are public but editable only by author
- Games are public for everyone to view

---

## 🎨 Real Game Examples Included

1. **Baldur's Gate 3** ($59.99) - CRPG
2. **Cyberpunk 2077** ($49.99) - Action RPG
3. **Elden Ring** ($59.99) - Action RPG
4. **The Sims 4** ($39.99) - Simulation
5. **Palworld** ($29.99) - Action Adventure
6. **Dragon Age: Inquisition** ($19.99, 50% OFF) - RPG
7. **Halo Infinite** (FREE) - FPS
8. **Stardew Valley** ($14.99) - Farming

---

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel (Recommended)
```bash
npm i -g vercel
vercel
```

### Deploy to Netlify
```bash
npm run build
# Upload the 'dist' folder to Netlify
```

### Deploy to GitHub Pages
```bash
npm run build
# Push 'dist' folder to GitHub Pages
```

---

## 📱 Responsive Design

The platform is fully responsive:
- **Desktop**: Full 2-column layout
- **Tablet**: Stacked layout with optimization
- **Mobile**: Single column, touch-optimized

---

## 🔧 Customization

### Add New Games
Edit `/src/data/gameData.js`:
```javascript
{
    id: 9,
    title: "Your Game Title",
    price: 29.99,
    image: "url_to_game_image",
    description: "Game description",
    // ... other fields
}
```

### Change Branding
Edit `/src/components/Navbar.jsx` and logo color in CSS variables

### Modify Colors
Edit `/src/styles/variables.css`:
```css
--accent-primary: #00f0ff;     /* Cyan */
--accent-secondary: #7000ff;   /* Purple */
```

---

## 🐛 Troubleshooting

### Supabase Connection Not Working
1. Check .env.local file exists and has correct credentials
2. Verify Supabase project is active
3. Check browser console for errors
4. Fallback data will show if DB unavailable

### Games Not Showing
- Check if gameService.js is importing from gameData.js
- Verify REAL_GAMES array is populated
- Check for console errors

### Buttons Not Working
- Clear browser cache and localStorage
- Restart development server
- Check console for JavaScript errors

### Images Not Loading
- Verify image URLs are accessible
- Check CORS settings in Supabase
- Use HTTPS URLs only

---

## 📚 API Reference

### gameService.js Functions

```javascript
// Get all games
getGames()

// Get single game by ID
getGameById(id)

// Get user's library
getLibrary()

// Add game to library
addToLibrary(game)

// Remove game from library
removeFromLibrary(gameId)

// Check if game in library
isInLibrary(gameId)
```

---

## 🎓 Learning Resources

- [Supabase Documentation](https://supabase.com/docs)
- [React Router](https://reactrouter.com/)
- [Framer Motion](https://www.framer.com/motion/)
- [Lucide Icons](https://lucide.dev/)

---

## 📞 Support

For issues or questions:
1. Check the troubleshooting section above
2. Review the DATABASE_SETUP.sql file
3. Check browser console for errors
4. Verify Supabase credentials

---

## 📄 License

This project is open source and available for personal and commercial use.

---

## 🎉 You're All Set!

Your gaming platform is now ready to use. Start by:
1. Installing dependencies
2. Setting up Supabase
3. Running the dev server
4. Exploring the store and adding games to your library!

Happy gaming! 🎮
