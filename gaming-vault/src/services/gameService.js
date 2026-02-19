
import { supabase } from '../lib/supabase';
import { REAL_GAMES } from '../data/gameData';

// Use Real Games as primary data source, with fallback mock data
const FALLBACK_GAMES = REAL_GAMES;

// Helper to normalize data from DB or Mock
const normalizeGame = (game) => ({
    ...game,
    releaseDate: game.release_date || game.releaseDate,
    // Ensure genre is always an array if it's a string in DB
    genre: Array.isArray(game.genre) ? game.genre : (game.genre ? [game.genre] : [])
});

export const getGames = async () => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('games')
                .select('*')
                .order('id', { ascending: true }); // Ordered by ID to keep consistent

            if (!error && data && data.length > 0) {
                return data.map(normalizeGame);
            }
        } catch (err) {
            console.warn("Database fetch failed, falling back to real games data");
        }
    }
    return Promise.resolve(FALLBACK_GAMES);
};

export const getGameById = async (id) => {
    if (supabase) {
        try {
            const { data, error } = await supabase
                .from('games')
                .select('*')
                .eq('id', id)
                .single();

            if (!error && data) {
                return normalizeGame(data);
            }
        } catch (err) {
            // Fallback
        }
    }
    const game = FALLBACK_GAMES.find((g) => g.id === parseInt(id));
    return Promise.resolve(game || null);
};

export const getLibrary = async () => {
    if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            try {
                const { data, error } = await supabase
                    .from('user_library')
                    .select('game_id, games(*)')
                    .eq('user_id', user.id);

                if (!error && data) {
                    return data.map(item => normalizeGame(item.games));
                }
            } catch (err) {
                console.error("Failed to fetch library from DB", err);
            }
        }
    }

    // Fallback to local storage
    const library = localStorage.getItem('gaming-vault-library');
    return library ? JSON.parse(library) : [];
};

export const addToLibrary = async (game) => {
    // 1. Update Local Storage for immediate UI feedback (and offline support/dev)
    const library = await getLibrary();
    // Check if already in library (client-side check to avoid duplicates)
    if (!library.find(g => g.id === game.id)) {
        // Update Local Storage
        const localLib = localStorage.getItem('gaming-vault-library');
        const parsedLib = localLib ? JSON.parse(localLib) : [];
        const updated = [...parsedLib, game];
        localStorage.setItem('gaming-vault-library', JSON.stringify(updated));

        // 2. Sync to Supabase
        if (supabase) {
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                try {
                    await supabase
                        .from('user_library')
                        .insert([{ user_id: user.id, game_id: game.id }]);
                } catch (err) {
                    console.error('Failed to sync to database:', err);
                }
            }
        }
        return true;
    }
    return false;
};

export const removeFromLibrary = async (gameId) => {
    // 1. Update Local Storage
    const localLib = localStorage.getItem('gaming-vault-library');
    if (localLib) {
        const parsedLib = JSON.parse(localLib);
        const updated = parsedLib.filter(g => g.id !== gameId);
        localStorage.setItem('gaming-vault-library', JSON.stringify(updated));
    }

    // 2. Sync to Supabase
    if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        if (user) {
            try {
                await supabase
                    .from('user_library')
                    .delete()
                    .eq('user_id', user.id)
                    .eq('game_id', gameId);
            } catch (err) {
                console.error('Failed to sync to database:', err);
            }
        }
    }
    return true;
};

export const isInLibrary = async (gameId) => {
    const library = await getLibrary();
    return library.some(g => g.id === parseInt(gameId));
};
