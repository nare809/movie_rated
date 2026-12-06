import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useUserLibrary } from '../hooks/useUserLibrary';
import { getGenres } from '../api/tmdb';
import { useQuery } from '@tanstack/react-query';
import MovieCard from '../components/movies/MovieCard';
import PersonalizedRecommendationsSection from '../components/movies/PersonalizedRecommendationsSection';
import { Link } from 'react-router-dom';
import { 
  User as UserIcon, 
  CheckCircle2, 
  Sparkles, 
  Clock, 
  Compass, 
  Heart, 
  Film, 
  LogIn, 
  Loader2 
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const { user, openSignInModal } = useAuth();
  const { watchedList, favorites, watchlist, genreCounts, isLoading } = useUserLibrary();

  // Fetch TMDB Genre dictionary for labels
  const { data: genreData } = useQuery({
    queryKey: ['genresDict'],
    queryFn: getGenres,
  });

  const genreMap = React.useMemo(() => {
    const map: Record<number, string> = {};
    genreData?.genres.forEach(g => {
      map[g.id] = g.name;
    });
    return map;
  }, [genreData]);

  // Compute top favorite genre analytics
  const topGenresList = React.useMemo(() => {
    const totalCount = Object.values(genreCounts).reduce((a, b) => a + b, 0) || 1;
    return Object.entries(genreCounts)
      .map(([idStr, count]) => ({
        id: Number(idStr),
        name: genreMap[Number(idStr)] || `Genre ${idStr}`,
        count,
        percentage: Math.round((count / totalCount) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  }, [genreCounts, genreMap]);

  const userName = user?.displayName || user?.email?.split('@')[0] || 'Movie Enthusiast';

  if (isLoading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <Loader2 className="w-10 h-10 text-rose-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-[1440px] animate-in fade-in duration-500">
      {/* Welcome Banner */}
      <div className="relative mb-10 p-6 md:p-8 rounded-3xl bg-gradient-to-r from-rose-900/60 via-purple-900/40 to-slate-900/80 border border-white/10 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-rose-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-rose-600 to-pink-500 flex items-center justify-center shadow-xl shadow-rose-600/30 border border-white/20">
              {user?.photoURL ? (
                <img src={user.photoURL} alt={userName} className="w-full h-full object-cover rounded-2xl" />
              ) : (
                <UserIcon className="w-8 h-8 text-white" />
              )}
            </div>
            <div>
              <h1 className="text-2xl md:text-4xl font-black text-foreground tracking-tight">
                Hi {userName} 👋
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Welcome to your personal entertainment command center.
              </p>
            </div>
          </div>

          {!user && (
            <button
              onClick={openSignInModal}
              className="flex items-center gap-2 px-5 py-2.5 rounded-2xl bg-gradient-to-r from-rose-600 to-pink-600 text-white font-extrabold text-sm shadow-xl hover:scale-105 transition-all"
            >
              <LogIn className="w-4 h-4" />
              <span>Sign In with Firebase</span>
            </button>
          )}
        </div>

        {/* Dashboard Quick Stats Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-8 pt-6 border-t border-white/10">
          <div className="p-3.5 rounded-2xl bg-card/40 backdrop-blur-md border border-white/5">
            <div className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-1">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <span>Watched Movies</span>
            </div>
            <div className="text-2xl font-black text-foreground">{watchedList.length}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-card/40 backdrop-blur-md border border-white/5">
            <div className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-1">
              <Heart className="w-4 h-4 text-rose-400" />
              <span>My Favorites</span>
            </div>
            <div className="text-2xl font-black text-foreground">{favorites.length}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-card/40 backdrop-blur-md border border-white/5">
            <div className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-1">
              <Clock className="w-4 h-4 text-purple-400" />
              <span>Watchlist</span>
            </div>
            <div className="text-2xl font-black text-foreground">{watchlist.length}</div>
          </div>

          <div className="p-3.5 rounded-2xl bg-card/40 backdrop-blur-md border border-white/5">
            <div className="text-xs font-bold text-muted-foreground flex items-center gap-1.5 mb-1">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <span>Top Taste</span>
            </div>
            <div className="text-base font-black text-foreground truncate">
              {topGenresList[0]?.name || 'Explorer'}
            </div>
          </div>
        </div>
      </div>

      {/* Favorite Genres Analytics Row */}
      {topGenresList.length > 0 && (
        <div className="mb-12">
          <h2 className="text-xl font-black text-foreground mb-4 border-l-4 border-rose-500 pl-3">
            Favorite Genres
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
            {topGenresList.map((g) => (
              <div key={g.id} className="p-4 rounded-2xl bg-card border border-border flex flex-col justify-between shadow-sm">
                <div className="text-xs font-extrabold text-foreground mb-2 truncate">{g.name}</div>
                <div className="w-full bg-secondary h-2 rounded-full overflow-hidden mb-2">
                  <div 
                    className="bg-gradient-to-r from-rose-500 to-pink-500 h-full rounded-full" 
                    style={{ width: `${Math.max(g.percentage, 12)}%` }} 
                  />
                </div>
                <div className="text-[10px] font-bold text-muted-foreground flex justify-between">
                  <span>{g.count} titles</span>
                  <span>{g.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Version 1 Personalized Recommendations */}
      <PersonalizedRecommendationsSection />

      {/* Watched Movies & History Grid */}
      <div className="mb-12">
        <div className="flex items-center justify-between mb-6 border-l-4 border-emerald-500 pl-3">
          <h2 className="text-2xl font-black text-foreground">
            Watch History & Watched Movies
          </h2>
          {watchedList.length > 0 && (
            <Link 
              to="/my-history" 
              className="text-xs font-bold text-emerald-500 hover:text-emerald-400 transition-colors"
            >
              View Full History ({watchedList.length}) &rarr;
            </Link>
          )}
        </div>

        {watchedList.length === 0 ? (
          <div className="py-12 text-center bg-secondary/30 rounded-2xl border border-dashed border-border">
            <Film className="w-10 h-10 text-emerald-500 mx-auto mb-3 opacity-60" />
            <h3 className="text-base font-bold text-foreground mb-1">No Watched History Yet</h3>
            <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
              Movies and TV shows you watch or mark as watched will automatically appear here.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-all shadow-md"
            >
              <Compass className="w-4 h-4" />
              <span>Browse Movies</span>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
            {watchedList.slice(0, 12).map((item) => (
              <MovieCard key={item.id} movie={item} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Dashboard;
