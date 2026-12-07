import { useState, useEffect, useMemo, useCallback } from 'react';
import { useMutation } from '@tanstack/react-query';
import { UserService, type UserMediaItem } from '../services/userService';
import { useAuth } from '../context/AuthContext';
import type { MediaItem } from '../api/tmdb';

export const useUserLibrary = () => {
  const { user } = useAuth();

  const [favorites, setFavorites] = useState<UserMediaItem[]>([]);
  const [watchlist, setWatchlist] = useState<UserMediaItem[]>([]);
  const [watchedList, setWatchedList] = useState<UserMediaItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Real-time subscription for Favorites
  useEffect(() => {
    const unsub = UserService.subscribeToFavorites(user?.uid, (items) => {
      setFavorites(items);
      setIsLoading(false);
    });
    return () => unsub();
  }, [user?.uid]);

  // Real-time subscription for Watchlist
  useEffect(() => {
    const unsub = UserService.subscribeToWatchlist(user?.uid, (items) => {
      setWatchlist(items);
    });
    return () => unsub();
  }, [user?.uid]);

  // Real-time subscription for Watched History
  useEffect(() => {
    const unsub = UserService.subscribeToWatched(user?.uid, (items) => {
      setWatchedList(items);
    });
    return () => unsub();
  }, [user?.uid]);

  const favoritesSet = useMemo(() => new Set(favorites.map(item => item.id)), [favorites]);
  const watchlistSet = useMemo(() => new Set(watchlist.map(item => item.id)), [watchlist]);
  const watchedSet = useMemo(() => new Set(watchedList.map(item => item.id)), [watchedList]);

  // Compute genre frequency analytics & top genres
  const { topGenreIds, genreCounts } = useMemo(() => {
    const counts: Record<number, number> = {};
    const allCombined = [...watchedList, ...favorites];

    allCombined.forEach((item) => {
      if (item.genres && Array.isArray(item.genres)) {
        item.genres.forEach((g) => {
          counts[g.id] = (counts[g.id] || 0) + 1;
        });
      } else if (item.genre_ids && Array.isArray(item.genre_ids)) {
        item.genre_ids.forEach((gid) => {
          counts[gid] = (counts[gid] || 0) + 1;
        });
      }
    });

    const sortedGenreIds = Object.keys(counts)
      .map(Number)
      .sort((a, b) => counts[b] - counts[a]);

    return {
      topGenreIds: sortedGenreIds,
      genreCounts: counts,
    };
  }, [watchedList, favorites]);

  const addFavoriteMutation = useMutation({
    mutationFn: (media: MediaItem) => UserService.addToFavorites(user?.uid || null, media)
  });

  const removeFavoriteMutation = useMutation({
    mutationFn: (movieId: number) => UserService.removeFromFavorites(user?.uid || null, movieId)
  });

  const addWatchlistMutation = useMutation({
    mutationFn: (media: MediaItem) => UserService.addToWatchlist(user?.uid || null, media)
  });

  const removeWatchlistMutation = useMutation({
    mutationFn: (movieId: number) => UserService.removeFromWatchlist(user?.uid || null, movieId)
  });

  const addWatchedMutation = useMutation({
    mutationFn: ({ media, rating }: { media: MediaItem; rating?: number }) =>
      UserService.addToWatched(user?.uid || null, media, rating)
  });

  const removeWatchedMutation = useMutation({
    mutationFn: (movieId: number) => UserService.removeFromWatched(user?.uid || null, movieId)
  });

  const addWatchedMutate = addWatchedMutation.mutateAsync;
  const addWatched = useCallback(
    (media: MediaItem, rating?: number) => addWatchedMutate({ media, rating }),
    [addWatchedMutate]
  );

  return {
    favorites,
    watchlist,
    watchedList,
    topGenreIds,
    genreCounts,
    isFavorite: (id: number) => favoritesSet.has(id),
    isWatchlisted: (id: number) => watchlistSet.has(id),
    isWatched: (id: number) => watchedSet.has(id),
    isLoading,
    addFavorite: addFavoriteMutation.mutateAsync,
    removeFavorite: removeFavoriteMutation.mutateAsync,
    addWatchlist: addWatchlistMutation.mutateAsync,
    removeWatchlist: removeWatchlistMutation.mutateAsync,
    addWatched,
    removeWatched: removeWatchedMutation.mutateAsync,
  };
};
