import { useState, useEffect, useMemo, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { X, Play, Info, Star, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { getTrendingAll, OTT_PROVIDERS } from '../api/tmdb';
import type { MediaItem, MediaResponse } from '../api/tmdb';
import Loader from '../components/common/Loader';
import DiscoverySection from '../components/movies/DiscoverySection';
import { PlatformLogo } from '../components/movies/PlatformLogo';
import { fetchWithCache, CACHE_KEYS, CACHE_DURATION } from '../utils/cache';
import { useAuth } from '../context/AuthContext';
import { UserService } from '../services/userService';
import { slugify } from '../utils/slug';

const Home = () => {
  useSearchParams();
  const [searchParams] = useSearchParams();
  const [heroIndex, setHeroIndex] = useState(0);
  const topTodayRef = useRef<HTMLDivElement>(null);
  const topWeekRef = useRef<HTMLDivElement>(null);
  const platformsRef = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();

  const scrollRail = (ref: React.RefObject<HTMLDivElement | null>, dir: 'left' | 'right') => {
    if (!ref.current) return;
    ref.current.scrollBy({ left: dir === 'left' ? -420 : 420, behavior: 'smooth' });
  };

  const handleOpenMedia = (media: MediaItem) => {
     const isTv = media.media_type === 'tv' || !!media.first_air_date || !!media.name || !!(media as any).seasons;
     const type = isTv ? 'tv' : 'movie';
     const slug = slugify(media.title || media.name || '');
     navigate({
        pathname: `/${type}/${media.id}/${slug}`,
        search: searchParams.toString()
     });
  };
  
   const { user } = useAuth();
   const queryClient = useQueryClient();

   const { data: continueWatching } = useQuery({
      queryKey: ['continueWatching', user?.uid],
      queryFn: () => UserService.getContinueWatching(user?.uid || null),
      // enabled: always true now
      staleTime: 1000 * 60 * 1, // 1 min check
  });

   const handleRemoveContinueWatching = async (e: React.MouseEvent, movieId: number) => {
      e.stopPropagation();
      if (!user) return;
      
      try {
         await UserService.removeFromContinueWatching(user.uid, movieId);
         queryClient.invalidateQueries({ queryKey: ['continueWatching', user?.uid] });
      } catch (error) {
         console.error("Failed to remove from continue watching", error);
      }
   };

  const { data: topToday, isLoading, error } = useQuery({
    queryKey: ['trending', 'Daily Trend'],
    queryFn: () => fetchWithCache(CACHE_KEYS.DAILY_TREND, () => getTrendingAll('day'), CACHE_DURATION.DAY),
    staleTime: 1000 * 60 * 5,
  });

  const { data: topWeek } = useQuery({
    queryKey: ['trending', 'Weekly Trend'],
    queryFn: () => fetchWithCache(CACHE_KEYS.WEEKLY_TREND, () => getTrendingAll('week'), CACHE_DURATION.WEEK),
    staleTime: 1000 * 60 * 5,
  });

  const movieList = (topToday as MediaResponse)?.results as MediaItem[] | undefined;

  const heroItems = useMemo(
    () => (movieList || []).filter((m) => m.backdrop_path).slice(0, 5),
    [movieList]
  );

  useEffect(() => {
    if (heroItems.length <= 1) return;
    const timer = setInterval(() => {
      setHeroIndex((prev) => (prev + 1) % heroItems.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [heroItems.length]);

  if (isLoading) return <div className="min-h-screen pt-20"><Loader /></div>;
  if (error) return <div className="p-10 text-center text-destructive">Error loading movies</div>;

  const activeHero = heroItems[heroIndex % Math.max(heroItems.length, 1)];

  const handlePlayMedia = (media: MediaItem) => {
    const isTv = media.media_type === 'tv' || !!media.first_air_date || !!media.name || !!(media as any).seasons;
    const slug = slugify(media.title || media.name || '');
    navigate(isTv ? `/watch/tv/${media.id}/1/1/${slug}` : `/watch/movie/${media.id}/${slug}`);
  };

  return (
    <div className="bg-background">
      {/* Cinematic Mobile-First Glass Hero Billboard (Full Screen) */}
      {activeHero && (
        <section className="relative w-full min-h-[100svh] flex items-end overflow-hidden bg-slate-950">
          <img
            key={activeHero.id}
            src={`https://image.tmdb.org/t/p/w1280${activeHero.backdrop_path}`}
            alt={activeHero.title || activeHero.name}
            className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/30" />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/45 to-transparent" />
          {/* Smooth bottom blend into the page background (works in both light & dark modes) */}
          <div className="absolute inset-x-0 bottom-0 h-28 sm:h-36 bg-gradient-to-t from-background via-background/75 to-transparent pointer-events-none" />

          <div className="relative z-10 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 pb-24 sm:pb-28 pt-28">
            <div className="max-w-2xl space-y-3 sm:space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] font-bold uppercase tracking-wider text-rose-300">
                  <Sparkles className="w-3 h-3" />
                  {(activeHero.media_type === 'tv' || !!activeHero.first_air_date) ? 'TV Series' : 'Movie'}
                </span>
                {activeHero.vote_average ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-[11px] font-bold text-amber-300">
                    <Star className="w-3 h-3 fill-current" />
                    {activeHero.vote_average.toFixed(1)}
                  </span>
                ) : null}
                {(activeHero.release_date || activeHero.first_air_date) && (
                  <span className="px-2.5 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/10 text-[11px] font-semibold text-white/85">
                    {(activeHero.release_date || activeHero.first_air_date)?.split('-')[0]}
                  </span>
                )}
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white drop-shadow-xl leading-[1.08]">
                {activeHero.title || activeHero.name}
              </h1>

              {activeHero.overview && (
                <p className="text-xs sm:text-sm md:text-base text-slate-200/90 line-clamp-2 sm:line-clamp-3 leading-relaxed max-w-xl">
                  {activeHero.overview}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  onClick={() => handlePlayMedia(activeHero)}
                  className="inline-flex items-center gap-2 px-5 sm:px-6 py-2.5 sm:py-3 rounded-xl bg-gradient-to-r from-[#ff3366] via-rose-500 to-pink-600 hover:brightness-110 text-white font-bold text-sm shadow-xl shadow-[#ff3366]/30 border border-white/20 transition-all hover:scale-[1.03] active:scale-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Play Now</span>
                </button>

                <button
                  onClick={() => handleOpenMedia(activeHero)}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl bg-white/10 hover:bg-white/20 backdrop-blur-xl border border-white/15 text-white font-semibold text-sm transition-all active:scale-95"
                >
                  <Info className="w-4 h-4" />
                  <span>More Info</span>
                </button>
              </div>
            </div>

            {heroItems.length > 1 && (
              <div className="flex items-center gap-2 mt-6">
                {heroItems.map((item, idx) => (
                  <button
                    key={item.id}
                    onClick={() => setHeroIndex(idx)}
                    aria-label={`Show featured item ${idx + 1}`}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === heroIndex
                        ? 'w-8 bg-gradient-to-r from-[#ff3366] to-pink-500'
                        : 'w-2 bg-white/30 hover:bg-white/60'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      )}

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 -mt-12 sm:-mt-16 pb-12 relative z-20">
        

        
        {/* Continue Watching Section */}
        {continueWatching && continueWatching.length > 0 && (
          <section className="mb-12">
            <div className="flex items-center mb-6">
               <div className="w-1.5 h-8 bg-primary rounded-full mr-3"></div>
               <h2 className="text-3xl font-bold text-foreground">Continue Watching</h2>
            </div>
            
            <div className="flex gap-4 overflow-x-auto pt-2 pb-6 px-2 scrollbar-hide">
               {continueWatching.map((movie) => (
                  <div 
                    key={movie.id} 
                    className="flex-shrink-0 w-[200px] group cursor-pointer relative"
                    onClick={() => {
                       handleOpenMedia(movie);
                    }}
                  >
                     <div className="aspect-[16/9] rounded-xl overflow-hidden mb-2 relative shadow-lg group-hover:shadow-black/60 transition-all border border-black/10 dark:border-white/10 group-hover:border-primary/50">
                        {movie.backdrop_path ? (
                           <img 
                              src={`https://image.tmdb.org/t/p/w500${movie.backdrop_path}`} 
                              alt={movie.title}
                              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                           />
                        ) : (
                           <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground font-bold">No Image</div>
                        )}
                        
                          {/* Play Overlay */}
                          <div className="absolute inset-0 bg-black/30 group-hover:bg-black/10 transition-colors flex items-center justify-center">
                             {/* Remove Button */}
                             <button 
                               onClick={(e) => handleRemoveContinueWatching(e, movie.id)}
                               className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/60 hover:bg-primary backdrop-blur-md flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-all duration-300 z-30"
                               title="Remove from list"
                             >
                                <X className="w-4 h-4" />
                             </button>

                             <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-md flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-300">
                                <svg className="w-4 h-4 text-white fill-current ml-0.5" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                             </div>
                          </div>
                         
                         {/* Progress Bar (Fake for now, randomly 30-80%) */}
                         <div className="absolute bottom-0 left-0 right-0 h-1 bg-muted">
                            <div className="h-full bg-primary" style={{ width: `${30 + (movie.id % 50)}%` }}></div>
                         </div>
                     </div>
                     <h3 className="text-foreground font-bold text-sm truncate group-hover:text-primary transition-colors">{movie.title || movie.name}</h3>

                  </div>
               ))}
            </div>
          </section>
        )}

        {/* Top 10 Today & Top 10 This Week Glass Rails */}
        {[
          { title: 'Top 10 Today', items: (topToday as MediaResponse)?.results?.slice(0, 10) || [], ref: topTodayRef },
          { title: 'Top 10 This Week', items: (topWeek as MediaResponse)?.results?.slice(0, 10) || [], ref: topWeekRef },
        ].map((rail) =>
          rail.items.length > 0 ? (
            <section key={rail.title} className="mb-4">
              <div className="flex items-center justify-between gap-3 mb-5">
                <div className="flex items-center">
                  <div className="w-1.5 h-7 bg-gradient-to-b from-[#ff3366] to-pink-600 rounded-full mr-3" />
                  <h2 className="text-xl sm:text-2xl md:text-3xl font-black text-foreground tracking-tight">
                    {rail.title}
                  </h2>
                </div>

                {/* Scroll Arrows */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => scrollRail(rail.ref, 'left')}
                    aria-label={`Scroll ${rail.title} left`}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/15 backdrop-blur-md border border-black/10 dark:border-white/15 flex items-center justify-center text-foreground/80 hover:text-foreground transition-all active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => scrollRail(rail.ref, 'right')}
                    aria-label={`Scroll ${rail.title} right`}
                    className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/15 backdrop-blur-md border border-black/10 dark:border-white/15 flex items-center justify-center text-foreground/80 hover:text-foreground transition-all active:scale-95"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div
                ref={rail.ref}
                className="flex gap-2.5 sm:gap-3 overflow-x-auto pt-4 pb-8 px-2 pr-4 scrollbar-hide snap-x scroll-smooth"
              >
                {rail.items.map((movie: MediaItem, idx: number) => (
                  <div
                    key={`${rail.title}-${movie.id}`}
                    onClick={() => handleOpenMedia(movie)}
                    className="group relative flex-shrink-0 flex items-end cursor-pointer snap-start pl-5 sm:pl-6"
                  >
                    {/* Netflix / Prime Style Rank Number at Bottom-Left ABOVE the card */}
                    <span
                      className="absolute left-0.5 bottom-0 z-20 text-5xl sm:text-6xl font-black leading-none select-none pointer-events-none text-[#08090f] drop-shadow-sm group-hover:-translate-y-1.5 transition-transform duration-300"
                      style={{ WebkitTextStroke: '2px rgba(255,255,255,0.95)' }}
                    >
                      {idx + 1}
                    </span>

                    <div className="relative w-28 sm:w-[134px] aspect-[2/3] rounded-xl overflow-hidden bg-card border border-black/10 dark:border-white/10 group-hover:border-[#ff3366]/60 shadow-md shadow-black/10 dark:shadow-black/40 group-hover:shadow-lg group-hover:shadow-black/15 dark:group-hover:shadow-black/60 group-hover:-translate-y-1.5 transition-all duration-300 z-10">
                      {movie.poster_path ? (
                        <img
                          src={`https://image.tmdb.org/t/p/w300${movie.poster_path}`}
                          alt={movie.title || movie.name}
                          className="w-full h-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <div className="w-full h-full bg-muted flex items-center justify-center text-xs text-muted-foreground font-bold">
                          No Image
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/60 to-transparent" />
                      {movie.vote_average ? (
                        <div className="absolute top-2 right-2 px-1.5 py-0.5 rounded-md bg-black/60 backdrop-blur-md border border-white/15 text-[10px] font-bold text-amber-300 flex items-center gap-0.5">
                          <Star className="w-2.5 h-2.5 fill-current" />
                          {movie.vote_average.toFixed(1)}
                        </div>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null
        )}

        {/* Streaming Platforms Rail (Click opens dedicated /platform/:key page) */}
        <section className="mb-12">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div className="flex items-center">
              <div className="w-1.5 h-7 bg-gradient-to-b from-[#ff3366] to-pink-600 rounded-full mr-3" />
              <h2 className="text-xl sm:text-2xl font-black text-foreground tracking-tight">
                Streaming Platforms
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollRail(platformsRef, 'left')}
                aria-label="Scroll Streaming Platforms left"
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/15 backdrop-blur-md border border-black/10 dark:border-white/15 flex items-center justify-center text-foreground/80 hover:text-foreground transition-all active:scale-95"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollRail(platformsRef, 'right')}
                aria-label="Scroll Streaming Platforms right"
                className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/15 backdrop-blur-md border border-black/10 dark:border-white/15 flex items-center justify-center text-foreground/80 hover:text-foreground transition-all active:scale-95"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            ref={platformsRef}
            className="flex items-center gap-3 sm:gap-4 overflow-x-auto pt-3 pb-8 px-3 pr-6 scrollbar-hide snap-x scroll-smooth"
          >
            {Object.entries(OTT_PROVIDERS).map(([key, provider]) => (
              <button
                key={key}
                onClick={() => navigate(`/platform/${key}`)}
                className="snap-start flex-shrink-0 min-w-[150px] sm:min-w-[185px] h-20 sm:h-24 px-5 rounded-2xl bg-[#0d101b] dark:bg-white/[0.04] hover:bg-[#161b2e] dark:hover:bg-white/10 backdrop-blur-md border border-black/10 dark:border-white/10 hover:border-[#ff3366]/50 flex items-center justify-center transition-all duration-200 hover:-translate-y-1 active:scale-95 shadow-md shadow-black/10 dark:shadow-black/40 hover:shadow-lg hover:shadow-black/15"
              >
                <PlatformLogo platformKey={key} name={provider.name} />
              </button>
            ))}
          </div>
        </section>

         {/* Discovery Section (All Videos / Filters) */}
         <DiscoverySection />

       </div>
     </div>
   );
 };

export default Home;
