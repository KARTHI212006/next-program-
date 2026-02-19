
import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../lib/supabase';

const AuthContext = createContext({});

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const initAuth = async () => {
            try {
                if (supabase) {
                    // Check active session
                    const { data: { session } } = await supabase.auth.getSession();
                    setUser(session?.user ?? null);

                    // Listen for auth changes
                    const { data: { subscription } } = supabase.auth.onAuthStateChange(
                        (_event, session) => {
                            setUser(session?.user ?? null);
                        }
                    );

                    setLoading(false);
                    return () => subscription?.unsubscribe();
                } else {
                    // Mock user for dev without Supabase if needed (or just null)
                    const storedUser = localStorage.getItem('gaming-vault-user');
                    if (storedUser) setUser(JSON.parse(storedUser));
                    setLoading(false);
                }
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

    return (
        <AuthContext.Provider value={{ user, loading }}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => useContext(AuthContext);
