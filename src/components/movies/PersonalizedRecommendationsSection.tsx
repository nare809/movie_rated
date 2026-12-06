import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getPersonalizedRecommendations, type MediaItem } from '../../api/tmdb';
import { useUserLibrary } from '../../hooks/useUserLibrary';
import { useAuth } from '../../context/AuthContext';
import MovieCard from './MovieCard';
import { Sparkles, Compass, LogIn, Loader2 } from 'lucide-react';

const PersonalizedRecommendationsSection: React.FC = () => {
  const { user, openSignInModal } = useAuth();
  const { topGenreIds, watchedList } = useUserLibrary();

  const watchedIds = watchedList.map(item => item.id);

  const { data: recommendations = [], isLoading } = useQuery({
    queryKey: ['personalizedRecommendations', topGenreIds.join(','), watchedIds.length],
    queryFn: () => getPersonalizedRecommendations(topGenreIds, watchedIds),
    enabled: true,
  });

  return (
    <section className="mb-12 px-4 md:px-8 max-w-[1440px] mx-auto animate-in fade-in duration-500">
      {/* Section Title */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6 border-l-4 border-amber-500 pl-4">
        <div>
          <div className="flex items-center gap-2 text-amber-500 font-bold text-xs uppercase tracking-wider mb-1">
            <Sparkles className="w-4 h-4" />
            <span>Tailored To Your Taste • Algorithm v1</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">
            Recommended For You
          </h2>
        </div>

        {!user && (
          <button
            onClick={openSignInModal}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-rose-500 text-white font-bold text-xs shadow-lg hover:scale-105 transition-all self-start sm:self-auto"
          >
            <LogIn className="w-4 h-4" />
            <span>Sign In for Cloud Sync</span>
          </button>
        )}
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-amber-500 animate-spin" />
        </div>
      ) : recommendations.length === 0 ? (
        <div className="py-12 px-6 text-center bg-secondary/30 rounded-2xl border border-dashed border-border flex flex-col items-center justify-center gap-3">
          <Compass className="w-10 h-10 text-amber-500/70 animate-pulse" />
          <h3 className="text-base font-bold text-foreground">Discover Your First Recommendation</h3>
          <p className="text-xs text-muted-foreground max-w-md">
            Start watching or marking movies as watched! Our recommendation engine automatically analyzes your watch history to present top-rated unwatched suggestions.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
          {recommendations.slice(0, 20).map((media: MediaItem) => (
            <MovieCard key={media.id} movie={media} />
          ))}
        </div>
      )}
    </section>
  );
};

export default PersonalizedRecommendationsSection;
