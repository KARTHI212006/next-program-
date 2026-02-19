# 🎮 Gaming Vault - Complete Platform

A professional gaming marketplace built with React + Vite + Supabase, featuring real AAA games from Steam, full ecommerce functionality, and a beautiful Glass Morphism UI.

## ✨ Features

### 🎯 Core Features
- **8 Real AAA Games** - Authentic Steam game data with original images, prices, and descriptions
- **Dynamic Game Store** - Browse, search, and filter by price
- **Game Details Page** - Comprehensive information with screenshots, system requirements, and ratings
- **Shopping Cart** - Add games with persistent localStorage
- **Game Library** - View purchased games, remove from library
- **Wishlist System** - Save favorite games with heart toggle
- **Share Functionality** - Copy game links to clipboard
- **Responsive Design** - Fully functional on mobile, tablet, and desktop

### 🛒 Ecommerce Features
- Real-time price calculations
- Discount display and management
- "Buy Now" one-click purchasing
- Cart management with add/remove options
- Library viewing with game ownership display
- Ratings and review information

### 🎨 UI/UX Features
- Glass Morphism design system
- Smooth animations and transitions
- Gradient overlays and backgrounds
- Icon-based navigation (Lucide React)
- Professional color scheme with CSS variables
- Responsive grid layouts

### 🔧 Technical Features
- React 19.2.0 with React Router v7
- Vite 7.3.1 for rapid development
- localStorage for cart/wishlist/library persistence
- Supabase integration (optional): PostgreSQL database with Row Level Security
- Service layer architecture for data management
- Error handling with automatic fallback to real game data
- Hot module replacement for seamless development

## 📋 Real Games Included

1. **Baldur's Gate 3** - $59.99 (RPG)
2. **Cyberpunk 2077** - $49.99 (50% OFF) (Action RPG)
3. **Elden Ring** - $59.99 (RPG)
4. **Palworld** - $29.99 (Action)
5. **Dragon Age: Inquisition** - $19.99 (50% OFF) (RPG)
6. **Halo Infinite** - FREE (Shooter)
7. **Stardew Valley** - $14.99 (Simulation)
8. **The Sims 4** - $39.99 (Simulation)

All games feature:
- Real Steam CDN images
- Official descriptions
- System requirements
- Screenshot galleries
- Video information
- Developer/publisher info
- Accurate ratings and review counts

## 🚀 Quick Start

### Prerequisites
- Node.js 16+ and npm
- (Optional) Supabase account for database features

### Installation

```bash
# 1. Clone or download this repository
cd gaming-vault

# 2. Install dependencies
npm install

# 3. Start development server
npm run dev
```

The app will open at `http://localhost:5173`

## 🔧 Configuration

### Without Database (Local Mode)
The app works perfectly without any configuration:
- All games load from `src/data/gameData.js`
- Cart and library persist using localStorage
- All features fully functional

### With Supabase Database (Optional)

1. **Create Supabase Project**
   - Go to [supabase.com](https://supabase.com)
   - Create new project
   - Wait for project to initialize

2. **Get API Credentials**
   - In Supabase, go: Settings > API
   - Copy Project URL (VITE_SUPABASE_URL)
   - Copy Anon Public Key (VITE_SUPABASE_ANON_KEY)

3. **Create .env.local**
   ```bash
   cp .env.local.example .env.local
   ```

4. **Add Credentials**
   - Edit `.env.local`
   - Paste your Supabase URL and key

5. **Run Database Setup**
   - In Supabase, go: SQL Editor > New Query
   - Copy content from `DATABASE_SETUP.sql`
   - Paste and run

6. **Restart Dev Server**
   ```bash
   npm run dev
   ```

## 📁 Project Structure

```
gaming-vault/
├── src/
│   ├── data/
│   │   └── gameData.js              # 8 real AAA games
│   ├── services/
│   │   └── gameService.js           # Data fetching with DB fallback
│   ├── pages/
│   │   ├── Store.jsx                # Game catalog
│   │   ├── GameDetails.jsx          # Game info + buttons
│   │   ├── Library.jsx              # Owned games
│   │   ├── Cart.jsx                 # Shopping cart
│   │   ├── Settings.jsx             # Settings page
│   │   ├── About.jsx                # About page
│   │   └── Contact.jsx              # Contact page
│   ├── components/
│   │   ├── Navbar.jsx               # Top navigation
│   │   ├── GameCard.jsx             # Game card component
│   │   ├── Layout.jsx               # Page wrapper
│   │   └── ...
│   ├── styles/
│   │   ├── main.css                 # Global styles
│   │   ├── glass.css                # Glass morphism
│   │   └── variables.css            # CSS variables
│   ├── App.jsx                      # Router + state
│   ├── main.jsx                     # Entry point
│   └── index.css                    # Global CSS
├── public/                           # Static assets
├── DATABASE_SETUP.sql               # Supabase schema
├── .env.local.example               # Environment template
├── SETUP_GUIDE.md                   # Detailed setup guide
├── FEATURES.md                      # Feature documentation
├── TESTING_GUIDE.md                 # Testing checklist
├── TROUBLESHOOTING.md               # Problem solutions
├── QUICK_REFERENCE.md               # Developer reference
├── package.json                     # Dependencies
├── vite.config.js                   # Build config
└── README.md                        # This file
```

## 🎮 How to Use

### 1. Browse Games
- Open Store tab
- Scroll through 8 real games
- See prices, discounts, ratings

### 2. View Game Details
- Click any game card
- See full details, screenshots, system requirements
- Read description and reviews

### 3. Buy a Game
- Click "Buy Now" button
- Game instantly added to library
- Button changes to "In Library"

### 4. Add to Cart
- Click "Add to Cart" button
- Item persists in cart tab
- Shows quantity and total

### 5. Manage Wishlist
- Click heart icon to add to wishlist
- Heart fills with red color
- All wishlist items save locally

### 6. Share Games
- Click "Share" button
- URL copied to clipboard
- Paste anywhere to share

### 7. View Library
- Click Library tab
- See all purchased games
- Click "Remove" to delete purchase

## 📊 State Management

The app uses React hooks with localStorage persistence:

```javascript
// Cart (localStorage: 'gaming-vault-cart')
{
  itemId: { id, title, price, ... }
}

// Library (localStorage: 'gaming-vault-library')
[
  { id: 1, title: "Game", ... },
  { id: 2, title: "Game 2", ... }
]

// Wishlist (localStorage: 'gaming-vault-wishlist')
[1, 2, 3]  // Game IDs
```

With Supabase enabled, data automatically syncs to database.

## 🗄️ Database Schema (Supabase)

### Tables (8 total)
- **games** - Game catalog (id, title, price, image, details, etc.)
- **library_items** - User purchases (user_id, game_id, purchase_date)
- **cart_items** - Shopping cart (user_id, game_id, quantity)
- **wishlists** - Saved games (user_id, game_id)
- **reviews** - User reviews (user_id, game_id, rating, comment)
- **orders** - Purchase history (user_id, total, date)
- **order_items** - Order lines (order_id, game_id, price)
- **auth.users** - User accounts (managed by Supabase)

### Row Level Security
All tables have RLS policies:
- Users can only see/modify their own data
- Public read on games table
- Service role for admin operations

## 🛠️ Customization

### Change Games
Edit `src/data/gameData.js`:
```javascript
export const REAL_GAMES = [
  {
    id: 1,
    title: "Your Game",
    price: 29.99,
    // ... more fields
  },
  // Add more games
];
```

### Modify Colors
Edit `src/styles/variables.css`:
```css
:root {
  --primary: #7c3aed;      /* Purple */
  --secondary: #06b6d4;    /* Cyan */
  --background: #0f172a;   /* Dark blue */
  /* ... more variables */
}
```

### Adjust Styling
- Global: `src/styles/main.css`
- Components: Inline className with Tailwind-style classes
- Glass effect: `src/styles/glass.css`

### Add Features
1. Create new page in `src/pages/`
2. Add route in `App.jsx`
3. Add tab in navigation
4. Implement functionality

## 🧪 Testing

### Manual Testing Checklist
See [TESTING_GUIDE.md](TESTING_GUIDE.md) for comprehensive testing:
- 20 different test scenarios
- Manual verification steps
- localStorage inspection methods
- Responsive design testing

### Quick Test
```bash
npm run dev
# 1. Open localhost:5173
# 2. Click "Store" tab
# 3. Click any game
# 4. Click "Buy Now"
# 5. Go to "Library" tab
# 6. Game should appear
```

## 🐛 Troubleshooting

For common issues, see [TROUBLESHOOTING.md](TROUBLESHOOTING.md):
- App won't start
- Games not displaying
- Images not loading
- Buttons not working
- localStorage issues
- Supabase connection problems
- Performance issues
- And more...

## 📖 Documentation

- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Complete setup and deployment guide
- **[FEATURES.md](FEATURES.md)** - Detailed feature documentation
- **[TESTING_GUIDE.md](TESTING_GUIDE.md)** - Testing procedures
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Problem solutions
- **[QUICK_REFERENCE.md](QUICK_REFERENCE.md)** - Quick lookup reference

## 🚀 Deployment

### Deploy to Vercel (Recommended)
```bash
npm run build
# Push to GitHub
# Connect to Vercel
# Auto-deploys on push
```

### Deploy to Netlify
```bash
npm run build
# Drag 'dist' folder to Netlify
# Or connect GitHub repo
```

### Deploy to GitHub Pages
```bash
npm run build
# Push dist/ folder to gh-pages branch
```

### Deploy to Custom Server
```bash
npm run build
# Upload dist/ to your server
# Configure web server to serve index.html
```

## 🔐 Security

- Row Level Security (RLS) on all database tables
- Public anon key for client-side operations
- Sensitive operations require authentication
- Environment variables protect credentials
- No personal data stored without consent

## 📦 Dependencies

### Core
- **react** 19.2.0 - UI library
- **react-router-dom** 7.0 - Client routing
- **vite** 7.3.1 - Build tool

### UI/Animation
- **framer-motion** - Smooth animations
- **lucide-react** - Icon library

### Database (Optional)
- **@supabase/supabase-js** - Database client

### Development
- **@vitejs/plugin-react** - React support
- **eslint** - Code linting

## 📄 License

This project is open source. Feel free to use, modify, and distribute.

## 🤝 Contributing

Contributions welcome! To contribute:
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## 💡 Ideas for Enhancement

- Payment gateway integration (Stripe, PayPal)
- User authentication and profiles
- Review and rating system with user submission
- Game recommendations based on library
- Social sharing and wishlist sharing
- Admin dashboard for game management
- Email notifications for sales
- Advanced search and filters
- Community forums
- Achievement/badge system

## 🎯 Roadmap

- [ ] Payment processing (Stripe)
- [ ] User authentication (Supabase Auth)
- [ ] Advanced recommendations
- [ ] Community features
- [ ] Mobile app (React Native)
- [ ] API endpoints for third-party
- [ ] Analytics dashboard
- [ ] Moderation tools

## 📞 Support

Having issues? Check:
1. [TROUBLESHOOTING.md](TROUBLESHOOTING.md) - Problem solutions
2. [TESTING_GUIDE.md](TESTING_GUIDE.md) - Verification steps
3. Browser console (F12) for errors
4. Network tab for failed requests

## 🎉 Thanks!

Thank you for using Gaming Vault! Enjoy building your gaming marketplace! 🚀

---

**Built with ❤️ using React, Vite, and Supabase**

Last Updated: 2024
Version: 1.0.0 (Production Ready)
