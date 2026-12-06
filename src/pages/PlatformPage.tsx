import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { getPlatformCatalog, OTT_PROVIDERS, type OttProviderKey, type MediaItem } from '../api/tmdb';
import MovieCard from '../components/movies/MovieCard';
import { PlatformLogo } from '../components/movies/PlatformLogo';
import SEO from '../components/common/SEO';

const PlatformPage = () => {
  const { platformKey } = useParams<{ platformKey: string }>();
  const navigate = useNavigate();

  const validKey = (platformKey && platformKey in OTT_PROVIDERS ? platformKey : 'netflix') as OttProviderKey;
  const provider = OTT_PROVIDERS[validKey];

  const [mediaType, setMediaType] = useState<'all' | 'movie' | 'tv'>('all');
  const [sortBy, setSortBy] = useState<'popularity.desc' | 'vote_average.desc' | 'primary_release_date.desc'>('popularity.desc');
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<MediaItem[]>([]);

  useEffect(() => {
    setPage(1);
    setItems([]);
  }, [validKey, mediaType, sortBy]);

  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['platformCatalog', validKey, mediaType, sortBy, page],
    queryFn: () => getPlatformCatalog(validKey, mediaType, page, sortBy),
    staleTime: 1000 * 60 * 10,
  });

  useEffect(() => {
    if (!data?.results) return;
    if (page === 1) {
      setItems(data.results);
    } else {
      setItems((prev) => {
        const seen = new Set(prev.map((m) => `${m.media_type}-${m.id}`));
        const next = data.results.filter((m) => !seen.has(`${m.media_type}-${m.id}`));
        return [...prev, ...next];
      });
    }
  }, [data, page]);

  const hasMore = data ? page < Math.min(data.total_pages || 1, 20) : false;

  return (
    <div className="min-h-screen bg-background pt-6 pb-16">
      <SEO
        title={`${provider.name} Movies & TV Shows | VidPlay`}
        description={`Browse popular movies and TV shows streaming on ${provider.name}.`}
      />

      <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8">
        {/* Platform Glass Header */}
        <div
          className="relative rounded-3xl p-5 sm:p-8 mb-8 bg-white/[0.04] backdrop-blur-2xl border border-white/10 shadow-2xl overflow-hidden"
          style={{ boxShadow: `0 20px 50px -20px ${provider.color}55` }}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate(-1)}
                className="w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-all active:scale-95 shrink-0"
                title="Go Back"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>

              <div className="flex flex-col gap-1">
                <PlatformLogo platformKey={validKey} name={provider.name} />
                <p className="text-xs sm:text-sm text-muted-foreground font-medium">
                  Movies &amp; TV Shows streaming on {provider.name}
                </p>
              </div>
            </div>

            {/* Media Type & Sort Controls */}
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <div className="flex items-center gap-1 bg-white/5 backdrop-blur-md p-1 rounded-xl border border-white/10">
                {(['all', 'movie', 'tv'] as const).map((type) => (
                  <button
                    key={type}
                    onClick={() => setMediaType(type)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ${
                      mediaType === type
                        ? 'bg-gradient-to-r from-[#ff3366] via-rose-500 to-pink-600 text-white shadow-md shadow-[#ff3366]/25'
                        : 'text-muted-foreground hover:text-white'
                    }`}
                  >
                    {type === 'tv' ? 'TV Shows' : type}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 bg-white/5 backdrop-blur-md p-1 rounded-xl border border-white/10">
                {[
                  { label: 'Popular', value: 'popularity.desc' as const },
                  { label: 'Top Rated', value: 'vote_average.desc' as const },
                  { label: 'Newest', value: 'primary_release_date.desc' as const },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => setSortBy(opt.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                      sortBy === opt.value
                        ? 'bg-white/15 text-white'
                        : 'text-muted-foreground hover:text-white'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Platform Switcher */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-5 border-t border-white/10 scrollbar-hide">
            {Object.entries(OTT_PROVIDERS).map(([key, p]) => {
              const active = key === validKey;
              return (
                <button
                  key={key}
                  onClick={() => navigate(`/platform/${key}`)}
                  style={{ borderColor: active ? p.color : undefined }}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'bg-white/5 text-muted-foreground hover:text-white border-white/10'
                  }`}
                >
                  {p.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Results Grid */}
        {isLoading && page === 1 ? (
          <div className="flex items-center justify-center py-24">
            <Loader2 className="w-8 h-8 text-[#ff3366] animate-spin" />
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-muted-foreground bg-white/5 rounded-2xl border border-white/10">
            <p className="font-semibold text-sm">No titles found for {provider.name}.</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4 sm:gap-6">
              {items.map((media) => (
                <MovieCard key={`${media.media_type}-${media.id}`} movie={media} />
              ))}
            </div>

            {hasMore && (
              <div className="flex justify-center mt-10">
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={isFetching}
                  className="px-6 py-2.5 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/15 text-white text-xs sm:text-sm font-bold transition-all disabled:opacity-50"
                >
                  {isFetching ? 'Loading...' : 'Load More'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default PlatformPage;
