import React, { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getWeeklyPlatformReleases, OTT_PROVIDERS, type MediaItem } from '../../api/tmdb';
import MovieCard from './MovieCard';
import { Calendar, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';

const PlatformWordmark: React.FC<{ platformKey: string; name: string }> = ({ platformKey, name }) => {
  switch (platformKey) {
    case 'netflix':
      return (
        <span className="text-[#E50914] font-black text-xl sm:text-2xl tracking-wider uppercase select-none">
          NETFLIX
        </span>
      );
    case 'prime':
      return (
        <div className="flex flex-col items-center leading-none select-none">
          <span className="text-white font-bold text-base sm:text-lg tracking-tight">prime video</span>
          <svg viewBox="0 0 80 14" className="w-14 h-2.5 text-[#00A8E1] fill-current mt-0.5" aria-hidden="true">
            <path d="M4 3c18 10 46 10 66 0 1.5-.8 3.2.8 1.8 2.2-20 13-50 13-70 0C.5 4 2.2 2.2 4 3zm62-1.5c2.2-.8 5.8-.5 6.8 1.2 1 1.6-.4 4.8-1.6 6.2-.6.7-1.5.4-1.2-.5.8-2 1.2-4 .6-4.8-.6-.8-2.8-.6-4.6-.2-.8.2-1-.9 0-1.9z" />
          </svg>
        </div>
      );
    case 'hotstar':
      return (
        <div className="flex items-center gap-1.5 select-none">
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-[#38bdf8] fill-current" aria-hidden="true">
            <path d="M12 2l2.4 6.6L21 9.2l-5 4.4 1.5 6.6L12 16.8 6.5 20.2 8 13.6 3 9.2l6.6-.6L12 2z" />
          </svg>
          <span className="text-white font-extrabold text-base sm:text-lg tracking-tight">
            Disney<span className="text-[#38bdf8]">+</span> Hotstar
          </span>
        </div>
      );
    case 'apple':
      return (
        <div className="flex items-center gap-1 text-white select-none">
          <svg viewBox="0 0 24 24" className="w-5 h-5 fill-current" aria-hidden="true">
            <path d="M16.4 12.7c0-2.1 1.7-3.1 1.8-3.2-1-1.4-2.5-1.6-3-1.7-1.3-.1-2.5.8-3.1.8-.7 0-1.7-.7-2.7-.7-1.4 0-2.7.8-3.4 2.1-1.5 2.5-.4 6.3 1 8.3.7 1 1.5 2.1 2.6 2 1 0 1.4-.7 2.7-.7 1.2 0 1.6.7 2.7.7 1.1 0 1.8-1 2.5-2 .8-1.1 1.1-2.2 1.1-2.3 0 0-2.2-.8-2.2-3.3zM14.3 6.3c.6-.7 1-1.7.9-2.7-.8 0-1.9.6-2.5 1.3-.5.6-1 1.6-.9 2.6 1 .1 1.9-.5 2.5-1.2z" />
          </svg>
          <span className="font-bold text-xl sm:text-2xl tracking-tight">tv+</span>
        </div>
      );
    case 'sonyliv':
      return (
        <span className="font-black text-lg sm:text-xl tracking-tight select-none">
          <span className="text-white">Sony</span>
          <span className="text-[#FF6F00]">LIV</span>
        </span>
      );
    case 'zee5':
      return (
        <span className="px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#8A2BE2] to-[#ec4899] text-white font-black text-base sm:text-lg tracking-wider select-none">
          ZEE5
        </span>
      );
    default:
      return <span className="text-white font-bold text-base">{name}</span>;
  }
};

const WeeklyReleasesSection: React.FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<keyof typeof OTT_PROVIDERS | 'all'>('all');
  const [mediaType, setMediaType] = useState<'all' | 'movie' | 'tv'>('all');
  const platformsRef = useRef<HTMLDivElement>(null);

  const scrollPlatforms = (dir: 'left' | 'right') => {
    platformsRef.current?.scrollBy({ left: dir === 'left' ? -380 : 380, behavior: 'smooth' });
  };

  const { data, isLoading } = useQuery({
    queryKey: ['weeklyReleases', selectedPlatform, mediaType],
    queryFn: () => getWeeklyPlatformReleases(selectedPlatform, mediaType, 1),
    staleTime: 1000 * 60 * 15, // Cache for 15 minutes
  });

  const releases = data?.results || [];

  return (
    <section className="mb-12 animate-in fade-in duration-500">
      {/* Streaming Platforms Rail (matches dark-glass tile showcase) */}
      <div className="mb-10">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
              Streaming Platforms
            </h2>
            <span className="h-4 w-px bg-white/15" />
            <button
              onClick={() => setSelectedPlatform('all')}
              className={`text-xs font-bold transition-colors ${
                selectedPlatform === 'all' ? 'text-indigo-400' : 'text-muted-foreground hover:text-white'
              }`}
            >
              View all
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => scrollPlatforms('left')}
              aria-label="Scroll Streaming Platforms left"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/80 hover:text-white transition-all active:scale-95"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => scrollPlatforms('right')}
              aria-label="Scroll Streaming Platforms right"
              className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/15 backdrop-blur-md border border-white/15 flex items-center justify-center text-white/80 hover:text-white transition-all active:scale-95"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={platformsRef}
          className="flex items-center gap-3 sm:gap-4 overflow-x-auto pb-2 scrollbar-hide snap-x scroll-smooth"
        >
          {Object.entries(OTT_PROVIDERS).map(([key, provider]) => {
            const isSelected = selectedPlatform === key;
            return (
              <button
                key={key}
                onClick={() =>
                  setSelectedPlatform(isSelected ? 'all' : (key as keyof typeof OTT_PROVIDERS))
                }
                style={{
                  borderColor: isSelected ? provider.color : undefined,
                  boxShadow: isSelected ? `0 10px 28px -8px ${provider.color}66` : undefined,
                }}
                className={`snap-start flex-shrink-0 min-w-[155px] sm:min-w-[190px] h-20 sm:h-24 px-5 rounded-2xl border backdrop-blur-md flex items-center justify-center transition-all duration-200 ${
                  isSelected
                    ? 'bg-white/15 scale-[1.02]'
                    : 'bg-white/[0.04] hover:bg-white/10 border-white/10'
                }`}
              >
                <PlatformWordmark platformKey={key} name={provider.name} />
              </button>
            );
          })}
        </div>
      </div>

      {/* Header & Section Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6 border-l-4 border-indigo-500 pl-4">
        <div>
          <div className="flex items-center gap-2 text-indigo-400 font-bold text-xs uppercase tracking-wider mb-1">
            <Calendar className="w-4 h-4" />
            <span>Updated Every Friday</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-foreground tracking-tight">
            This Week Releases
          </h2>
        </div>

        {/* Media Type Toggle */}
        <div className="flex items-center gap-1 bg-white/5 backdrop-blur-md p-1 rounded-xl border border-white/10 self-start md:self-auto">
          {(['all', 'movie', 'tv'] as const).map((type) => (
            <button
              key={type}
              onClick={() => setMediaType(type)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all capitalize ${
                mediaType === type
                  ? 'bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white shadow-md'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="w-8 h-8 text-rose-500 animate-spin" />
        </div>
      ) : releases.length === 0 ? (
        <div className="py-12 text-center text-muted-foreground bg-secondary/30 rounded-2xl border border-dashed border-border">
          <p className="font-semibold text-sm">No new releases found for this platform filter this week.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
          {releases.slice(0, 18).map((media: MediaItem) => (
            <MovieCard key={media.id} movie={media} />
          ))}
        </div>
      )}
    </section>
  );
};

export default WeeklyReleasesSection;
