import { create } from 'zustand';

import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AppUser, LanguageCode } from '../types';

type AuthState = {
  user: AppUser | null;
  loading: boolean;
  setPreferredLanguage: (language: LanguageCode) => void;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<void>;
};

function profileFromEmail(email: string, name?: string): AppUser {
  return {
    email,
    id: email.toLowerCase(),
    name: name || email.split('@')[0] || 'Student Seller',
    preferredLanguage: 'en',
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  loading: false,
  user: null,
  signIn: async (email, password) => {
    if (!email || !password) {
      throw new Error('Email and password are required.');
    }

    set({ loading: true });
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) {
          throw error;
        }
        set({
          user: {
            email: data.user.email ?? email,
            id: data.user.id,
            name: data.user.user_metadata?.name ?? email.split('@')[0],
            preferredLanguage: data.user.user_metadata?.preferredLanguage ?? 'en',
          },
        });
        return;
      }

      set({ user: profileFromEmail(email) });
    } finally {
      set({ loading: false });
    }
  },
  signOut: async () => {
    set({ loading: true });
    try {
      if (isSupabaseConfigured) {
        await supabase.auth.signOut();
      }
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  },
  setPreferredLanguage: (language) => {
    set((state) => ({
      user: state.user ? { ...state.user, preferredLanguage: language } : state.user,
    }));
  },
  signUp: async (email, password, name) => {
    if (!email || !password || !name) {
      throw new Error('Name, email, and password are required.');
    }

    set({ loading: true });
    try {
      if (isSupabaseConfigured) {
        const { data, error } = await supabase.auth.signUp({
          email,
          options: { data: { name } },
          password,
        });
        if (error) {
          throw error;
        }
        set({
          user: {
            email: data.user?.email ?? email,
            id: data.user?.id ?? email.toLowerCase(),
            name,
            preferredLanguage: 'en',
          },
        });
        return;
      }

      set({ user: profileFromEmail(email, name) });
    } finally {
      set({ loading: false });
    }
  },
}));
