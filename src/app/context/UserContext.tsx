"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { DB } from "@/lib/db";
import { User } from "@supabase/supabase-js";

type UserContextValue = {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
  username: string;
  avatar_url: string | null;
};

const UserContext = createContext<UserContextValue>({
  user: null,
  isAdmin: false,
  loading: true,
  username: "Gebruiker",
  avatar_url: null,
});

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<{ username: string; avatar_url: string | null; role: string } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reset links sent from the Supabase dashboard land on the site URL.
    const { hash, pathname } = window.location;
    if (pathname !== "/reset-password" && new URLSearchParams(hash.slice(1)).get("type") === "recovery") {
      window.location.replace(`/reset-password${hash}`);
    }
  }, []);

  useEffect(() => {
    let profileUserId: string | null = null;

    const fetchProfile = async (userId: string) => {
      const { data, error } = await supabase
        .from(DB.TABLES.PROFILES)
        .select("username, avatar_url, role")
        .eq("id", userId)
        .single();
      if (profileUserId !== userId) return; // logged out or switched account meanwhile
      if (!error && data) setProfile(data);
      else profileUserId = null; // retry on the next auth event
      setLoading(false);
    };

    // Also fires once with the initial session.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      const currentUser = session?.user ?? null;
      setUser(currentUser);

      if (!currentUser) {
        profileUserId = null;
        setProfile(null);
        setLoading(false);
        return;
      }

      // Token refreshes keep the same user: don't show the loading state again for those.
      if (currentUser.id === profileUserId) return;

      profileUserId = currentUser.id;
      setProfile(null);
      setLoading(true);
      fetchProfile(currentUser.id);
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <UserContext.Provider value={{
      user,
      isAdmin: profile?.role === DB.ROLES.ADMIN,
      loading,
      username: profile?.username || user?.user_metadata?.username || "Gebruiker",
      avatar_url: profile?.avatar_url || null,
    }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}
