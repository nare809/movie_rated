import { Link, Outlet, useSearchParams, useNavigate, useLocation } from 'react-router-dom';
import { Sparkles, Search as SearchIcon, X, Loader2, Sun, Moon, Home as HomeIcon, Film, Tv, Bookmark, Play, Star } from 'lucide-react';
import { useState, useEffect, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { searchMulti, type MediaItem } from '../api/tmdb';
import { slugify } from '../utils/slug';
import Footer from './navigation/Footer';
import MovieDetailModal from './movies/MovieDetailModal';
import SignInModal from './auth/SignInModal';
import UserProfileDropdown from './auth/UserProfileDropdown';
import ProfileEditModal from './auth/ProfileEditModal';
import AlertModal from './common/AlertModal';
import FaceIcon from './common/FaceIcon';
import InstallPrompt from './common/InstallPrompt';
import { useAuth } from '../context/AuthContext';
import { useUserLibrary } from '../hooks/useUserLibrary';
import { ThemeProvider, useTheme } from '../context/ThemeContext';

const Navbar = ({ onSignInClick, onEditProfile }: { onSignInClick: () => void, onEditProfile: () => void }) => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  // Prefetch user library to ensure cache is hot on other pages
  useUserLibrary();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const navigate = useNavigate();

  // Debounce search query for API calls
  const [debouncedQuery, setDebouncedQuery] = useState('');
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(searchQuery), 300); // 300ms debounce
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const { data: searchResults, isLoading } = useQuery({
     queryKey: ['search', debouncedQuery],
     queryFn: () => searchMulti(debouncedQuery),
     enabled: !!debouncedQuery && isFocused,
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsFocused(false); // Close dropdown
      navigate(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  const handleSelectResult = (item: MediaItem) => {
      const type = item.media_type === 'tv' ? 'tv' : 'movie';
      const slug = slugify(item.title || item.name || '');
      navigate(`/${type}/${item.id}/${slug}`);
      setIsFocused(false);
  };

  return (
    <>
      {/* Backdrop Blur Overlay */}
      {isFocused && (
         <div 
           className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 transition-opacity animate-in fade-in duration-300"
           onClick={() => setIsFocused(false)}
         />
      )}

      <nav className="fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-1.25rem)] max-w-5xl h-12 sm:h-14 rounded-full bg-[#0b0d17]/35 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/40 px-3 sm:px-4 flex items-center justify-between gap-2 sm:gap-4 transition-all duration-300">
          {/* Logo */}
          <div className={`flex items-center shrink-0 transition-opacity duration-300 ${isFocused ? 'opacity-0 w-0 overflow-hidden hidden md:flex md:opacity-100 md:w-auto' : ''}`}>
            <Link to="/" className="flex items-center gap-1.5 group">
              <div className="relative flex items-center">
                 <h1 className="text-base sm:text-lg font-black tracking-tight text-white">VidPlay</h1>
                 <Sparkles className="w-2.5 h-2.5 text-[#ff3366] -mt-3 ml-0.5 fill-current" />
              </div>
            </Link>
          </div>
          
          {/* Center Search Bar (Transparent to match glass header) */}
          <div className={`flex items-center justify-center transition-all duration-500 ease-in-out ${isFocused ? 'w-full max-w-3xl' : 'flex-1 max-w-[160px] sm:max-w-md md:max-w-xl'} mx-auto relative`}>
             <form onSubmit={handleSearch} className={`relative w-full group z-50 transition-transform duration-300 ${isFocused ? 'scale-105' : ''}`}>
                <input 
                  type="text" 
                  placeholder="Search..." 
                  className={`w-full bg-transparent text-xs md:text-sm text-white pl-8 md:pl-11 pr-7 md:pr-10 py-1.5 md:py-2 rounded-full outline-none ring-0 focus:ring-0 transition-all duration-300 placeholder:text-white/60 font-medium border ${isFocused ? 'border-[#ff3366]/80 bg-black/30 backdrop-blur-xl shadow-lg' : 'border-white/15 hover:border-white/30'}`}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => setIsFocused(true)}
                />
                <SearchIcon className={`absolute left-2.5 md:left-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 md:w-4 md:h-4 transition-colors ${isFocused ? 'text-[#ff3366]' : 'text-white/60'}`} />
                
                {searchQuery && (
                    <button 
                      type="button"
                      onClick={() => { setSearchQuery(''); setIsFocused(true); }}
                      className="absolute right-2 md:right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    >
                        <X className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </button>
                )}

                {/* Live Results Dropdown - Modern OTT Suggestion List */}
                {isFocused && searchQuery.length > 2 && (
                    <div className="absolute top-full left-0 right-0 mt-3 bg-[#0d101b]/95 backdrop-blur-2xl rounded-2xl border border-white/15 shadow-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                        {isLoading ? (
                            <div className="p-8 flex justify-center">
                                <Loader2 className="w-6 h-6 text-[#ff3366] animate-spin" />
                            </div>
                        ) : searchResults?.results?.length ? (
                            <div className="p-2.5 sm:p-3">
                                <div className="flex items-center justify-between mb-2 px-2">
                                    <span className="text-[11px] font-bold text-white/50 uppercase tracking-wider">Top Suggestions</span>
                                    <button 
                                      type="button"
                                      onClick={() => handleSearch({ preventDefault: () => {} } as unknown as React.FormEvent)}
                                      className="text-xs font-bold text-[#ff3366] hover:text-rose-300 transition-colors"
                                    >
                                        View all results →
                                    </button>
                                </div>
                                <div className="max-h-[60vh] overflow-y-auto divide-y divide-white/5 scrollbar-hide">
                                    {searchResults.results.slice(0, 6).map((movie: MediaItem) => {
                                      const isTv = movie.media_type === 'tv' || !!movie.first_air_date;
                                      const year = (movie.release_date || movie.first_air_date)?.split('-')[0];
                                      return (
                                        <div 
                                          key={movie.id}
                                          onClick={() => handleSelectResult(movie)}
                                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-white/10 cursor-pointer transition-colors group/item"
                                        >
                                            <div className="w-11 h-16 rounded-lg overflow-hidden bg-white/5 border border-white/10 shrink-0">
                                                {movie.poster_path ? (
                                                    <img 
                                                      src={`https://image.tmdb.org/t/p/w200${movie.poster_path}`} 
                                                      className="w-full h-full object-cover group-hover/item:scale-105 transition-transform duration-300" 
                                                      alt={movie.title || movie.name}
                                                    />
                                                ) : (
                                                    <div className="w-full h-full flex items-center justify-center text-[9px] text-white/40 font-bold">N/A</div>
                                                )}
                                            </div>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-white font-bold text-xs sm:text-sm truncate group-hover/item:text-rose-300 transition-colors">
                                                    {movie.title || movie.name}
                                                </h4>
                                                <div className="flex items-center gap-2 mt-1 text-[11px] text-white/60">
                                                    <span className="px-1.5 py-0.5 rounded bg-white/10 text-[10px] font-semibold text-white/80">
                                                        {isTv ? 'TV' : 'Movie'}
                                                    </span>
                                                    {year && <span>{year}</span>}
                                                    {movie.vote_average ? (
                                                        <span className="inline-flex items-center gap-0.5 text-amber-300 font-semibold">
                                                            <Star className="w-3 h-3 fill-current" />
                                                            {movie.vote_average.toFixed(1)}
                                                        </span>
                                                    ) : null}
                                                </div>
                                            </div>
                                            <div className="w-8 h-8 rounded-full bg-white/5 group-hover/item:bg-gradient-to-r group-hover/item:from-[#ff3366] group-hover/item:to-pink-600 flex items-center justify-center text-white/60 group-hover/item:text-white transition-all shrink-0">
                                                <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
                                            </div>
                                        </div>
                                      );
                                    })}
                                </div>
                            </div>
                        ) : (
                            <div className="p-8 text-center">
                                <div className="text-white/50 text-sm font-medium">No results found for "{searchQuery}"</div>
                            </div>
                        )}
                    </div>
                )}
             </form>
          </div>
          
           {/* Right Actions */}
           <div className={`flex items-center space-x-1.5 sm:space-x-2 shrink-0 justify-end transition-opacity duration-300 relative ${isFocused ? 'opacity-0 hidden md:flex md:opacity-100' : ''}`}>
              {/* Conditional Auth UI */}
              {user ? (
                 <UserProfileDropdown onEditProfile={onEditProfile} />
              ) : (
                <button 
                   onClick={onSignInClick}
                   className="flex items-center space-x-2 bg-transparent md:bg-secondary hover:bg-accent rounded-full p-1 md:pr-4 transition-colors group">
                 <div className="w-8 h-8 md:w-9 md:h-9 rounded-full bg-[#ff3366] flex items-center justify-center group-hover:scale-110 transition-transform">
                    <div className="scale-125 md:scale-150 text-white">
                       <FaceIcon type={4} className="w-3.5 h-3.5 md:w-4 md:h-4" />
                    </div>
                 </div>
                 <span className="hidden md:inline text-xs font-bold text-secondary-foreground">Sign In</span>
              </button>
              )}

             {/* Theme Toggle Icon */}
             <button 
               onClick={toggleTheme}
               className="w-8 h-8 rounded-full bg-secondary hover:bg-accent flex items-center justify-center text-muted-foreground transition-colors"
               title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
             >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
             </button>
          </div>
      </nav>
    </>
  );
}

const Layout = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Logic to parse URL for /movie/123 or /tv/456
  // Prioritize URL path over query params for "modern" feeling
  const pathMatch = location.pathname.match(/\/(movie|tv)\/(\d+)/);
  
  let mediaId = searchParams.get('id');
  let mediaType = searchParams.get('type') as 'movie' | 'tv';

  if (pathMatch) {
      mediaType = pathMatch[1] as 'movie' | 'tv';
      mediaId = pathMatch[2];
  }
  
  // useMemo to prevent useEffect re-triggering on every render due to new object reference
  const selectedMedia = useMemo(() => {
    return (mediaId && mediaType) ? { id: mediaId, type: mediaType } : null;
  }, [mediaId, mediaType]);

  const { isSignInModalOpen, closeSignInModal, openSignInModal, isAlertModalOpen, alertMessage, closeAlertModal } = useAuth();
  const [isProfileEditOpen, setIsProfileEditOpen] = useState(false);

  // Reset title when no media selected (Home View)
  useEffect(() => {
     if (!selectedMedia) {
         document.title = 'VidPlay - Stream Movies & TV';
     }
  }, [selectedMedia]);

  const handleCloseMedia = () => {
     if (pathMatch) {
         if (window.history.length > 1) {
             navigate(-1);
         } else {
             navigate({
                pathname: '/',
                search: searchParams.toString()
             });
         }
     } else {
         const newParams = new URLSearchParams(searchParams);
         newParams.delete('id');
         newParams.delete('type');
         setSearchParams(newParams);
     }
  };

  const isHomeHeroRoute =
    location.pathname === '/' ||
    location.pathname.startsWith('/movies') ||
    location.pathname.startsWith('/tv') ||
    location.pathname.startsWith('/movie/');

  return (
    <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
      <div className="bg-background min-h-screen text-foreground font-sans flex flex-col relative transition-colors duration-300 pb-24">
        <Navbar
          onSignInClick={openSignInModal}
          onEditProfile={() => setIsProfileEditOpen(true)}
        />
        <div className={`${isHomeHeroRoute ? 'pt-0' : 'pt-16'} flex-grow`}>
          <Outlet />
        </div>
        <Footer />

        {/* Floating Pill Bottom Navigation Bar (Mobile-First) */}
        <nav
          aria-label="Primary Navigation"
          className="fixed bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 z-40 rounded-full bg-[#0b0d17]/60 backdrop-blur-2xl border border-white/15 shadow-2xl shadow-black/60 px-1.5 sm:px-2 py-1 sm:py-1.5 flex items-center justify-center gap-0.5 sm:gap-1 max-w-[calc(100%-1rem)]"
        >
          {[
            { label: 'Home', to: '/', icon: HomeIcon },
            { label: 'Movies', to: '/movies', icon: Film },
            { label: 'My List', to: '/my-list', icon: Bookmark },
            { label: 'TV', to: '/tv', icon: Tv },
          ].map((item) => {
            const Icon = item.icon;
            const active = item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => {
                  if (item.to === '/movies' || item.to === '/tv') {
                    setTimeout(() => {
                      document.getElementById('discovery-filters')?.scrollIntoView({ behavior: 'smooth' });
                    }, 80);
                  }
                }}
                className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#ff3366] via-rose-500 to-pink-600 text-white shadow-md shadow-[#ff3366]/30 border border-white/20'
                    : 'text-white/75 hover:text-white hover:bg-white/10'
                }`}
              >
                <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        
        {/* Global Modal */}
        {selectedMedia && (
          <MovieDetailModal 
            movieId={selectedMedia.id} 
            mediaType={selectedMedia.type} 
            onClose={handleCloseMedia} 
          />
        )}
        
        <SignInModal 
          isOpen={isSignInModalOpen} 
          onClose={closeSignInModal} 
        />

        <AlertModal 
           isOpen={isAlertModalOpen}
           onClose={closeAlertModal}
           message={alertMessage}
        />

        <ProfileEditModal
          isOpen={isProfileEditOpen}
          onClose={() => setIsProfileEditOpen(false)}
        />
        <InstallPrompt />
      </div>
    </ThemeProvider>
  );
};

export default Layout;
