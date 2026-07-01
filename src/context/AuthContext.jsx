import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

const AuthContext = createContext({
  user: null,
  session: null,
  loading: true,
  isMock: false,
  signUp: async () => {},
  signIn: async () => {},
  signOut: async () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    if (!supabase) {
      console.warn('Supabase is not configured. Falling back to Mock Developer Account for preview.');
      // Provide a mock user for previewing the app without credentials
      setUser({
        id: 'mock-uuid-1234-5678',
        email: 'developer@budgetmaster.local',
        user_metadata: { full_name: 'Senior Dev Reviewer' },
        created_at: new Date().toISOString(),
      });
      setIsMock(true);
      setLoading(false);
      return;
    }

    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const signUp = async (email, password, fullName) => {
    if (isMock) {
      // Mock signup logic
      setUser({
        id: 'mock-uuid-' + Math.random().toString(36).substr(2, 9),
        email,
        user_metadata: { full_name: fullName },
        created_at: new Date().toISOString(),
      });
      return { data: { user: { email } }, error: null };
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });
    return { data, error };
  };

  const signIn = async (email, password) => {
    if (isMock) {
      setUser({
        id: 'mock-uuid-1234-5678',
        email: email || 'developer@budgetmaster.local',
        user_metadata: { full_name: 'Senior Dev Reviewer' },
        created_at: new Date().toISOString(),
      });
      return { data: { user }, error: null };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  };

  const signOut = async () => {
    if (isMock) {
      setUser(null);
      return { error: null };
    }

    const { error } = await supabase.auth.signOut();
    return { error };
  };

  return (
    <AuthContext.Provider value={{ user, session, loading, isMock, signUp, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
