// Service for User Gamification, XP, Levels, Coins, Badges & Daily Spin

const USER_REWARDS_KEY = 'gaming-vault-user-rewards';
const REVIEWS_KEY = 'gaming-vault-reviews-data';

export const getInitialRewardsState = () => ({
    coins: 450,
    xp: 1250,
    level: 3,
    lastSpinDate: null,
    achievements: [
        { id: 'first_purchase', title: '🥉 First Purchase', desc: 'Bought your first game', unlocked: true, date: '2026-01-10' },
        { id: 'ten_games', title: '🥈 10 Games Owned', desc: 'Own 10+ games in library', unlocked: false },
        { id: 'top_reviewer', title: '🥇 Top Reviewer', desc: 'Write 5 verified game reviews', unlocked: true, date: '2026-02-01' },
        { id: 'daily_visitor', title: '🔥 Daily Visitor', desc: 'Visit NXT STORE 7 days in a row', unlocked: true, date: '2026-02-05' },
        { id: 'wishlist_100', title: '🎯 Wishlist Master', desc: 'Add 10+ games to wishlist', unlocked: false }
    ]
});

export const getUserRewards = () => {
    try {
        const data = localStorage.getItem(USER_REWARDS_KEY);
        if (data) return JSON.parse(data);
    } catch (e) {
        console.error(e);
    }
    const initial = getInitialRewardsState();
    localStorage.setItem(USER_REWARDS_KEY, JSON.stringify(initial));
    return initial;
};

export const saveUserRewards = (rewards) => {
    localStorage.setItem(USER_REWARDS_KEY, JSON.stringify(rewards));
    window.dispatchEvent(new Event('user-rewards-updated'));
};

export const addCoins = (amount) => {
    const rewards = getUserRewards();
    rewards.coins = (rewards.coins || 0) + amount;
    rewards.xp = (rewards.xp || 0) + amount * 2;
    rewards.level = Math.floor(rewards.xp / 500) + 1;
    saveUserRewards(rewards);
    return rewards;
};

export const canSpinDaily = () => {
    const rewards = getUserRewards();
    const today = new Date().toISOString().split('T')[0];
    return rewards.lastSpinDate !== today;
};

export const performDailySpin = () => {
    if (!canSpinDaily()) return { success: false, message: 'Daily spin already claimed today!' };
    
    const prizes = [
        { type: 'coins', value: 100, label: '100 Coins 🪙' },
        { type: 'coins', value: 250, label: '250 Coins 🪙' },
        { type: 'coupon', value: 'GAMER50', label: '50% OFF Coupon 🏷️' },
        { type: 'coins', value: 500, label: '500 Jackpot Coins 💰' },
        { type: 'dlc', value: 'Free Cyber DLC', label: 'Free DLC Code 🎮' },
        { type: 'coins', value: 50, label: '50 Coins 🪙' }
    ];

    const randomIndex = Math.floor(Math.random() * prizes.length);
    const wonPrize = prizes[randomIndex];

    const rewards = getUserRewards();
    const today = new Date().toISOString().split('T')[0];
    rewards.lastSpinDate = today;

    if (wonPrize.type === 'coins') {
        rewards.coins += wonPrize.value;
        rewards.xp += wonPrize.value * 2;
        rewards.level = Math.floor(rewards.xp / 500) + 1;
    }

    saveUserRewards(rewards);
    return { success: true, prize: wonPrize, rewards };
};

export const getGameReviews = (gameId) => {
    try {
        const reviews = JSON.parse(localStorage.getItem(`${REVIEWS_KEY}-${gameId}`) || '[]');
        return reviews;
    } catch (e) {
        return [];
    }
};

export const addGameReview = (gameId, newReview) => {
    const existing = getGameReviews(gameId);
    const reviewObj = {
        id: Date.now(),
        author: newReview.author || 'Anonymous Gamer',
        avatar: newReview.avatar || 'https://images.unsplash.com/photo-1566492031773-4f4e44671857?w=100&auto=format&fit=crop&q=80',
        rating: newReview.rating || 5,
        text: newReview.text,
        date: new Date().toLocaleDateString(),
        verified: true,
        helpfulCount: 0,
        helpfulUsers: [],
        replies: []
    };
    const updated = [reviewObj, ...existing];
    localStorage.setItem(`${REVIEWS_KEY}-${gameId}`, JSON.stringify(updated));
    addCoins(50);
    return updated;
};

export const toggleReviewHelpful = (gameId, reviewId, userId = 'guest') => {
    const existing = getGameReviews(gameId);
    const updated = existing.map(r => {
        if (r.id === reviewId) {
            const hasLiked = r.helpfulUsers?.includes(userId);
            const helpfulUsers = hasLiked ? r.helpfulUsers.filter(u => u !== userId) : [...(r.helpfulUsers || []), userId];
            return {
                ...r,
                helpfulCount: hasLiked ? Math.max(0, r.helpfulCount - 1) : (r.helpfulCount || 0) + 1,
                helpfulUsers
            };
        }
        return r;
    });
    localStorage.setItem(`${REVIEWS_KEY}-${gameId}`, JSON.stringify(updated));
    return updated;
};

export const addReviewReply = (gameId, reviewId, replyText, author = 'NXT Admin') => {
    const existing = getGameReviews(gameId);
    const updated = existing.map(r => {
        if (r.id === reviewId) {
            return {
                ...r,
                replies: [...(r.replies || []), { id: Date.now(), author, text: replyText, date: new Date().toLocaleDateString() }]
            };
        }
        return r;
    });
    localStorage.setItem(`${REVIEWS_KEY}-${gameId}`, JSON.stringify(updated));
    return updated;
};
