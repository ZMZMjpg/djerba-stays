"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { User } from "firebase/auth";
import { subscribeToAuthState } from "@/lib/auth";
import { DEMO_EVENT, demoUser, hasDemoSession } from "@/lib/demo-auth";

interface AuthContextValue {
  user: User | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  loading: true,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Temporary demo session takes precedence over Firebase auth.
    if (hasDemoSession()) {
      setUser(demoUser());
      setLoading(false);
    }

    const syncDemo = () => {
      setUser(hasDemoSession() ? demoUser() : null);
      setLoading(false);
    };
    window.addEventListener(DEMO_EVENT, syncDemo);

    const unsubscribe = subscribeToAuthState((nextUser) => {
      if (hasDemoSession()) return;
      setUser(nextUser);
      setLoading(false);
    });

    return () => {
      window.removeEventListener(DEMO_EVENT, syncDemo);
      unsubscribe();
    };
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
