'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { User } from '@/core/types';
import { MOCK_USERS } from '@/core/mockData';

interface AuthContextType {
    user: User | null;
    isLoading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<User | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    const login = useCallback(async (email: string, _password: string) => {
        setIsLoading(true);
        // Simulate API call
        await new Promise((r) => setTimeout(r, 800));

        // Map demo emails to mock users
        const userMap: Record<string, User> = {
            'secretary@demo.com': MOCK_USERS[0],
            'manager@demo.com': MOCK_USERS[1],
            'sector@demo.com': MOCK_USERS[2],
        };

        const matched = userMap[email] ?? MOCK_USERS[0];
        if (typeof window !== 'undefined') {
            localStorage.setItem('auth_token', 'mock-jwt-token');
        }
        setUser(matched);
        setIsLoading(false);
    }, []);

    const logout = useCallback(() => {
        if (typeof window !== 'undefined') {
            localStorage.removeItem('auth_token');
        }
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, isLoading, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used within AuthProvider');
    return ctx;
}
