"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { MotionConfig } from "motion/react";
import { getSupabaseBrowserClient } from "@/lib/supabase";
import type { FavoriteItem, LightboxEntry, LikeTargetType } from "@/lib/seed-data";

interface AuthUser {
  id: string;
  email: string;
  isDemo?: boolean;
}

interface LightboxState {
  items: LightboxEntry[];
  index: number;
  open: boolean;
}

interface AppContextValue {
  user: AuthUser | null;
  favorites: FavoriteItem[];
  likedKeys: Set<string>;
  drawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  aboutOpen: boolean;
  setAboutOpen: (open: boolean) => void;
  toggleFavorite: (item: Omit<FavoriteItem, "position">) => Promise<void>;
  reorderFavorites: (orderedIds: string[]) => Promise<void>;
  removeFavorite: (id: string) => Promise<void>;
  clearFavorites: () => Promise<void>;
  toggleLike: (targetType: LikeTargetType, targetId: string) => Promise<{ liked: boolean; count: number } | null>;
  lightbox: LightboxState;
  openLightbox: (items: LightboxEntry[], index?: number) => void;
  closeLightbox: () => void;
  setLightboxIndex: (idx: number) => void;
  signOut: () => Promise<void>;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const [likedKeys, setLikedKeys] = useState<Set<string>>(new Set());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [lightbox, setLightbox] = useState<LightboxState>({ items: [], index: 0, open: false });

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const authHeaders = useCallback(
    (activeUser?: AuthUser | null): Record<string, string> => {
      const target = activeUser !== undefined ? activeUser : user;
      return target?.id ? { "x-user-id": target.id } : {};
    },
    [user]
  );

  const loadRemoteState = useCallback(
    async (activeUser?: AuthUser | null) => {
      try {
        const headers = authHeaders(activeUser);
        const [favRes, likeRes] = await Promise.all([
          fetch("/api/favorites", { headers, cache: "no-store" }),
          fetch("/api/community/likes", { headers, cache: "no-store" }),
        ]);
        if (favRes.ok) {
          const data = (await favRes.json()) as { items?: FavoriteItem[] };
          setFavorites(data.items || []);
        }
        if (likeRes.ok) {
          const data = (await likeRes.json()) as { likedKeys?: string[] };
          setLikedKeys(new Set(data.likedKeys || []));
        }
      } catch {
        // 离线容错
      }
    },
    [authHeaders]
  );

  useEffect(() => {
    let mounted = true;
    const demoRaw = typeof window !== "undefined" ? sessionStorage.getItem("uq_demo_user") : null;
    if (demoRaw) {
      try {
        const parsed = JSON.parse(demoRaw) as AuthUser;
        setUser(parsed);
        loadRemoteState(parsed);
      } catch {
        loadRemoteState(null);
      }
    } else {
      loadRemoteState(null);
    }

    const sb = getSupabaseBrowserClient();
    if (!sb) return;

    sb.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      if (data.session?.user) {
        const nextUser: AuthUser = {
          id: data.session.user.id,
          email: data.session.user.email || "云端用户",
        };
        setUser(nextUser);
        loadRemoteState(nextUser);
      }
    });

    const { data: sub } = sb.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      if (session?.user) {
        const nextUser: AuthUser = {
          id: session.user.id,
          email: session.user.email || "云端用户",
        };
        setUser(nextUser);
        loadRemoteState(nextUser);
      } else if (!sessionStorage.getItem("uq_demo_user")) {
        setUser(null);
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadRemoteState]);

  const toggleFavorite = useCallback(
    async (item: Omit<FavoriteItem, "position">) => {
      const res = await fetch("/api/favorites", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ action: "toggle", item }),
      });
      if (res.ok) {
        const data = (await res.json()) as { added: boolean; items: FavoriteItem[] };
        setFavorites(data.items || []);
        showToast(data.added ? `已收藏「${item.title}」` : `已取消收藏「${item.title}」`);
      }
    },
    [authHeaders, showToast]
  );

  const reorderFavorites = useCallback(
    async (orderedIds: string[]) => {
      setFavorites((prev) => {
        const map = new Map(prev.map((it) => [it.id, it]));
        const next: FavoriteItem[] = [];
        for (const id of orderedIds) {
          const found = map.get(id);
          if (found) {
            next.push({ ...found, position: next.length });
            map.delete(id);
          }
        }
        map.forEach((it) => next.push({ ...it, position: next.length }));
        return next;
      });
      const res = await fetch("/api/favorites", {
        method: "PATCH",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ orderedIds }),
      });
      if (res.ok) {
        const data = (await res.json()) as { items: FavoriteItem[] };
        setFavorites(data.items || []);
      }
    },
    [authHeaders]
  );

  const removeFavorite = useCallback(
    async (id: string) => {
      const res = await fetch(`/api/favorites?id=${encodeURIComponent(id)}`, {
        method: "DELETE",
        headers: authHeaders(),
      });
      if (res.ok) {
        const data = (await res.json()) as { items: FavoriteItem[] };
        setFavorites(data.items || []);
      }
    },
    [authHeaders]
  );

  const clearFavorites = useCallback(async () => {
    const res = await fetch("/api/favorites", {
      method: "POST",
      headers: { "Content-Type": "application/json", ...authHeaders() },
      body: JSON.stringify({ action: "clear" }),
    });
    if (res.ok) {
      setFavorites([]);
      showToast("已清空收藏夹");
    }
  }, [authHeaders, showToast]);

  const toggleLike = useCallback(
    async (targetType: LikeTargetType, targetId: string) => {
      const res = await fetch("/api/community/likes", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders() },
        body: JSON.stringify({ targetType, targetId }),
      });
      if (!res.ok) return null;
      const data = (await res.json()) as { liked: boolean; count: number; likedKeys: string[] };
      setLikedKeys(new Set(data.likedKeys || []));
      return { liked: data.liked, count: data.count };
    },
    [authHeaders]
  );

  const openLightbox = useCallback((items: LightboxEntry[], index = 0) => {
    setLightbox({ items, index, open: true });
  }, []);

  const closeLightbox = useCallback(() => {
    setLightbox((prev) => ({ ...prev, open: false }));
  }, []);

  const setLightboxIndex = useCallback((index: number) => {
    setLightbox((prev) => ({
      ...prev,
      index: (index + prev.items.length) % Math.max(prev.items.length, 1),
    }));
  }, []);

  const signOut = useCallback(async () => {
    sessionStorage.removeItem("uq_demo_user");
    const sb = getSupabaseBrowserClient();
    if (sb) {
      try {
        await sb.auth.signOut();
      } catch {
        // ignore
      }
    }
    setUser(null);
    await loadRemoteState(null);
    showToast("已退出登录");
  }, [loadRemoteState, showToast]);

  return (
    <MotionConfig reducedMotion="user">
      <AppContext.Provider
        value={{
          user,
          favorites,
          likedKeys,
          drawerOpen,
          setDrawerOpen,
          aboutOpen,
          setAboutOpen,
          toggleFavorite,
          reorderFavorites,
          removeFavorite,
          clearFavorites,
          toggleLike,
          lightbox,
          openLightbox,
          closeLightbox,
          setLightboxIndex,
          signOut,
          showToast,
        }}
      >
        {children}
        {toast && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-6 left-1/2 z-[220] -translate-x-1/2 whitespace-nowrap rounded-full border border-[#e8c589]/35 bg-[#121215]/95 px-5 py-2 text-xs font-semibold text-[#f5f5f7] shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md"
          >
            {toast}
          </div>
        )}
      </AppContext.Provider>
    </MotionConfig>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
