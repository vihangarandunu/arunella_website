import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { supabase } from '../supabase';
import { User } from '@supabase/supabase-js';

export interface UserData {
  uid: string;
  name: string;
  email: string;
  role: 'admin' | 'cic' | 'teacher' | 'observer' | 'public';
  centerId?: string;
  regNo?: string;
  batch?: string;
  mobileNumber?: string;
  createdAt?: string;
}

interface AuthContextType {
  user: User | null;
  userData: UserData | null;
  loading: boolean;
  signInWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string, name: string, role?: UserData['role'], regNo?: string, centerId?: string, mobileNumber?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) {
        fetchUserData(session.user.id);
      } else {
        setUserData(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserData = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (error) {
        if (error.code !== 'PGRST116') { // PGRST116 means no rows returned
          console.error("Error fetching user data:", error);
        }
        setUserData(null);
      } else if (data) {
        setUserData({
          uid: data.id,
          name: data.name,
          email: data.email,
          role: data.role,
          centerId: data.center_id,
          regNo: data.reg_no,
          batch: data.batch,
          mobileNumber: data.mobile_number,
          createdAt: data.created_at
        });
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  const signInWithEmail = async (email: string, pass: string) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password: pass,
    });
    if (error) throw error;
  };

  const signUpWithEmail = async (email: string, pass: string, name: string, role: UserData['role'] = 'public', regNo?: string, centerId?: string, mobileNumber?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password: pass,
      options: {
        data: {
          name: name
        }
      }
    });

    if (error) throw error;
    if (!data.user) throw new Error("No user returned from signup");

    const isSuperAdmin = email === 'itzmerandunu@gmail.com';
    const finalRole = isSuperAdmin ? 'admin' : role;

    let processedRegNo = regNo || null;
    let batch = '';

    // Automatically extract registration number from university email for teachers and CICs
    if ((finalRole === 'teacher' || finalRole === 'cic') && email.toLowerCase().endsWith('@eng.pdn.ac.lk')) {
      const emailPrefix = email.split('@')[0].toLowerCase();
      // e.g. e20322 -> E/20/322
      if (emailPrefix.startsWith('e') && emailPrefix.length >= 4) {
        const yearPart = emailPrefix.substring(1, 3);
        const numberPart = emailPrefix.substring(3);
        processedRegNo = `E/${yearPart}/${numberPart}`;
      }
    }

    if (processedRegNo && processedRegNo.startsWith('E/')) {
      const parts = processedRegNo.split('/');
      if (parts.length >= 2) {
        batch = '20' + parts[1]; // e.g., E/24/322 -> 2024
      }
    }

    // Create user document in public.users
    const { error: insertError } = await supabase
      .from('users')
      .insert([
        {
          id: data.user.id,
          email: email,
          name: name,
          role: finalRole,
          reg_no: processedRegNo,
          batch: batch || null,
          center_id: centerId || null,
          mobile_number: mobileNumber || null
        }
      ]);

    if (insertError) {
      console.error("Error creating user record:", insertError);
      throw insertError;
    }

    // If role is cic and centerId is provided, update the centers table
    if (finalRole === 'cic' && centerId) {
      const { error: updateCenterError } = await supabase
        .from('centers')
        .update({
          coordinator_name: name,
          coordinator_phone: mobileNumber || null
        })
        .eq('id', centerId);

      if (updateCenterError) {
        console.error("Error updating center record:", updateCenterError);
        // We don't throw here to not break the signup flow if center update fails
      }
    }

    // Update local state
    setUserData({
      uid: data.user.id,
      name: name,
      email: email,
      role: finalRole,
      regNo: processedRegNo || undefined,
      batch: batch,
      centerId: centerId,
      mobileNumber: mobileNumber,
      createdAt: new Date().toISOString()
    });
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error("Error signing out", error);
    }
  };

  return (
    <AuthContext.Provider value={{ user, userData, loading, signInWithEmail, signUpWithEmail, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within an AuthProvider');
  return context;
};
