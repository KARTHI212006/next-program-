
import { supabase } from '../lib/supabase';

// Mock User for Fallback
const MOCK_USER = {
    id: 'u1',
    name: 'GamerOne (Mock)',
    email: 'user@example.com',
    user_metadata: {
        avatar_url: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=100&h=100',
        full_name: 'GamerOne'
    }
};

export const signUp = async (email, password, fullName) => {
    if (supabase) {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName,
                    avatar_url: `https://ui-avatars.com/api/?name=${fullName}&background=0D8ABC&color=fff`
                }
            }
        });
        if (error) throw error;
        return data;
    }
    // Mock Signup
    return { user: MOCK_USER, session: {} };
};

export const signIn = async (email, password) => {
    if (supabase) {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password
        });
        if (error) throw error;
        return data;
    }
    // Mock Login
    localStorage.setItem('gaming-vault-user', JSON.stringify(MOCK_USER));
    // Trigger reload to pick up local storage change in AuthContext fallback
    window.location.reload();
    return { user: MOCK_USER, session: {} };
};

export const signOut = async () => {
    if (supabase) {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
    }
    localStorage.removeItem('gaming-vault-user');
    window.location.reload();
};

export const getCurrentUser = async () => {
    if (supabase) {
        const { data: { user } } = await supabase.auth.getUser();
        return user;
    }
    const stored = localStorage.getItem('gaming-vault-user');
    return stored ? JSON.parse(stored) : null;
};
