import React, {
  createContext,
  useContext,
  useEffect,
  useState,
} from 'react';

import { supabase } from '../lib/supabase';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const loadProfile = async (currentSession) => {
      if (!currentSession) {
        if (active) {
          setProfile(null);
          setLoading(false);
        }
        return;
      }

      try {
        setLoading(true);

        const { data, error } = await supabase
          .from('profiles')
          .select('id, full_name, role, phone')
          .eq('id', currentSession.user.id)
          .maybeSingle();

        if (error) throw error;

        if (active) {
          setProfile(data);
        }
      } catch (error) {
        console.error('Profile loading error:', error);

        if (active) {
          setProfile(null);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    const { data: listener } =
      supabase.auth.onAuthStateChange(
        (_event, newSession) => {
          setSession(newSession);

          setTimeout(() => {
            if (active) loadProfile(newSession);
          }, 0);
        }
      );

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;

      if (error) {
        console.error('Session error:', error);
      }

      setSession(data.session);
      loadProfile(data.session);
    });

    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider
      value={{ session, profile, loading }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);