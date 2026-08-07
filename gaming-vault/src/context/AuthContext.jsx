
import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                let initialUser = null;

                // 1. Try Supabase session first
                if (supabase) {
                    const { data: { session } } = await supabase.auth.getSession();
                    if (session?.user) initialUser = session.user;
                }

                // 2. Fallback to Mock session if no Supabase user
                if (!initialUser) {
                    const storedUser = localStorage.getItem('gaming-vault-current-user');
                    if (storedUser) initialUser = JSON.parse(storedUser);
                }

                setUser(initialUser);

                // 3. Listen for Supabase auth changes if available
                let subscription = null;
                if (supabase) {
                    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
                        if (session?.user) {
                            setUser(session.user);
                        } else {
                            // Only clear if we don't have a mock user either
                            const hasMock = !!localStorage.getItem('gaming-vault-current-user');
                            if (!hasMock) setUser(null);
                        }
                    });
                    subscription = data.subscription;
                }

                setLoading(false);
                return () => subscription?.unsubscribe();
            } catch (error) {
                console.error('Auth initialization error:', error);
                setLoading(false);
            }
        };

        const cleanup = initAuth();
        return () => {
            if (cleanup && typeof cleanup === 'function') cleanup();
        };
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('gaming-vault-current-user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('gaming-vault-current-user');
        if (supabase) supabase.auth.signOut();
    };

    return (
        <AuthContext.Provider value={{ user, loading, login, logout }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
