import { supabase } from '../lib/supabase';

// Username/Password based authentication using localStorage (no email)
const USERS_STORAGE_KEY = 'gaming-vault-users';
const CURRENT_USER_KEY = 'gaming-vault-current-user';

// Helper to get all users from storage
const getAllUsers = () => {
    const users = localStorage.getItem(USERS_STORAGE_KEY);
    return users ? JSON.parse(users) : {};
};

// Helper to save users to storage
const saveUsers = (users) => {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
};

// Helper to hash password (basic, for demo)
const hashPassword = (password) => {
    let hash = 0;
    for (let i = 0; i < password.length; i++) {
        const char = password.charCodeAt(i);
        hash = ((hash << 5) - hash) + char;
        hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
};

export const signUp = async (username, password) => {
    if (!username || !password) {
        throw new Error('Username and password are required');
    }

    if (username.length < 3) {
        throw new Error('Username must be at least 3 characters');
    }

    if (password.length < 6) {
        throw new Error('Password must be at least 6 characters');
    }

    const users = getAllUsers();

    if (users[username.toLowerCase()]) {
        throw new Error('Username already exists');
    }

    // Create new user
    const newUser = {
        id: 'u' + Date.now(),
        username: username,
        email: `${username.toLowerCase()}@vault.mock`, // Mock email for compatibility
        passwordHash: hashPassword(password),
        avatar_url: `https://ui-avatars.com/api/?name=${username}&background=0D8ABC&color=fff`,
        created_at: new Date().toISOString()
    };

    users[username.toLowerCase()] = newUser;
    saveUsers(users);

    const userObj = {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        user_metadata: {
            username: newUser.username,
            avatar_url: newUser.avatar_url
        }
    };

    // Auto-login on signup
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));

    return {
        user: userObj,
        session: { access_token: 'local_' + newUser.id }
    };
};

export const signIn = async (username, password) => {
    if (!username || !password) {
        throw new Error('Username and password are required');
    }

    const users = getAllUsers();
    const user = users[username.toLowerCase()];

    if (!user) {
        throw new Error('Invalid username or password');
    }

    if (user.passwordHash !== hashPassword(password)) {
        throw new Error('Invalid username or password');
    }

    const userObj = {
        id: user.id,
        username: user.username,
        email: user.email || `${user.username.toLowerCase()}@vault.mock`,
        user_metadata: {
            username: user.username,
            avatar_url: user.avatar_url
        }
    };

    // Store current user
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(userObj));

    return {
        user: userObj,
        session: { access_token: 'local_' + user.id }
    };
};

export const signOut = async () => {
    localStorage.removeItem(CURRENT_USER_KEY);
    window.location.reload();
};

export const getCurrentUser = async () => {
    const stored = localStorage.getItem(CURRENT_USER_KEY);
    return stored ? JSON.parse(stored) : null;
};

export const resendConfirmationEmail = async (email) => {
    // Check rate limiting
    const rateLimitKey = `resend-email-${email}`;
    const resendData = localStorage.getItem(rateLimitKey);
    const now = Date.now();

    if (resendData) {
        const { lastAttempt, attempts } = JSON.parse(resendData);
        const timeSinceLastAttempt = now - lastAttempt;

        // 60-second cooldown between attempts
        if (timeSinceLastAttempt < 60000) {
            const remainingSeconds = Math.ceil((60000 - timeSinceLastAttempt) / 1000);
            throw new Error(`Please wait ${remainingSeconds}s before trying again`);
        }

        // Max 5 attempts per 24 hours
        if (attempts >= 5) {
            throw new Error('Too many resend attempts. Please try again in 24 hours.');
        }
    }

    // Update rate limit tracking
    const newAttempts = resendData ? JSON.parse(resendData).attempts + 1 : 1;
    localStorage.setItem(rateLimitKey, JSON.stringify({
        lastAttempt: now,
        attempts: newAttempts,
        email: email
    }));

    if (supabase) {
        const { error } = await supabase.auth.resend({
            type: 'signup',
            email
        });
        if (error) throw error;
        return { success: true, attempts: newAttempts };
    }
    return { success: true, attempts: newAttempts };
};

export const resetEmailConfirmation = (email) => {
    // Clear rate limiting for this email
    const rateLimitKey = `resend-email-${email}`;
    localStorage.removeItem(rateLimitKey);
    return { success: true };
};
