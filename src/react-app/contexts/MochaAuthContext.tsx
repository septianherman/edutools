import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { AuthProvider as MochaAuthProvider, useAuth as useMochaAuth } from '@getmocha/users-service/react';
import type { MochaUser } from '@getmocha/users-service/shared';

interface UserProfile {
  id: number;
  user_id: string;
  email: string;
  full_name: string;
  role: 'user' | 'admin';
  subscription_status: 'active' | 'inactive' | 'expired';
  subscription_type?: 'monthly' | 'yearly' | 'quarterly' | 'trial' | 'custom';
  subscription_start_date?: string;
  subscription_end_date?: string;
  created_at: string;
  updated_at: string;
}

interface EnhancedUser extends MochaUser {
  profile?: UserProfile;
}

interface AuthContextType {
  user: EnhancedUser | null;
  profile: UserProfile | null;
  isLoading: boolean;
  hasSubscription: () => boolean;
  isAdmin: () => boolean;
  login: () => Promise<void>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function AuthProviderInner({ children }: { children: ReactNode }) {
  const { user, isPending, redirectToLogin, logout: mochaLogout } = useMochaAuth();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [enhancedUser, setEnhancedUser] = useState<EnhancedUser | null>(null);

  useEffect(() => {
    if (isPending) {
      setIsLoading(true);
      return;
    }

    if (user) {
      fetchProfile();
    } else {
      setProfile(null);
      setEnhancedUser(null);
      setIsLoading(false);
    }
  }, [user, isPending]);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const response = await fetch('/api/users/me');
      if (response.ok) {
        const data = await response.json();
        setProfile(data.profile);
        setEnhancedUser({ ...data, profile: data.profile });
      } else {
        setProfile(null);
        setEnhancedUser(user);
      }
    } catch (error) {
      console.error('Failed to fetch profile:', error);
      setProfile(null);
      setEnhancedUser(user);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshProfile = async () => {
    if (user) {
      await fetchProfile();
    }
  };

  const login = async () => {
    await redirectToLogin();
  };

  const logout = async () => {
    try {
      await fetch('/api/logout');
    } catch (error) {
      console.error('Logout error:', error);
    }
    await mochaLogout();
    setProfile(null);
    setEnhancedUser(null);
  };

  const hasSubscription = (): boolean => {
    if (!profile) return false;
    
    const isActive = profile.subscription_status === 'active';
    const notExpired = profile.subscription_end_date ? 
      new Date(profile.subscription_end_date) > new Date() : false;
    
    return isActive && notExpired;
  };

  const isAdmin = (): boolean => {
    return profile?.role === 'admin';
  };

  const value = {
    user: enhancedUser,
    profile,
    isLoading,
    hasSubscription,
    isAdmin,
    login,
    logout,
    refreshProfile,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function AuthProvider({ children }: { children: ReactNode }) {
  return (
    <MochaAuthProvider>
      <AuthProviderInner>
        {children}
      </AuthProviderInner>
    </MochaAuthProvider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
