import { create } from 'zustand';
import { supabase } from '../lib/supabase';

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  loading: true,
  
  initialize: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ user: session.user, profile, loading: false });
      } else {
        set({ user: null, profile: null, loading: false });
      }
    } catch (error) {
      console.error('Auth init error:', error);
      set({ loading: false });
    }

    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: profile } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ user: session.user, profile });
      } else {
        set({ user: null, profile: null });
      }
    });
  },

  signIn: async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
    return data;
  },

  signUp: async (email, password, fullName, role = 'staff') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName, role }
      }
    });
    if (error) throw error;
    return data;
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, profile: null });
  },

  isAdmin: () => {
    const { profile } = get();
    return profile?.role === 'admin';
  },

  hasPermission: (permission) => {
    const { profile } = get();
    if (!profile) return false;
    
    const permissions = {
      admin: ['dashboard', 'products', 'stock', 'stock_adjust', 'purchase_orders', 'suppliers', 'reports', 'users', 'settings'],
      warehouse_manager: ['dashboard', 'products', 'stock', 'reports'],
      purchase_manager: ['dashboard', 'purchase_orders', 'suppliers', 'reports'],
      staff: ['dashboard', 'products', 'stock', 'reports']
    };
    
    return permissions[profile.role]?.includes(permission) || false;
  }
}));
