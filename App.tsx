import React, { useState, useEffect, useRef, useMemo } from 'react';
import { NAV_ITEMS } from './constants';
import { AppView, PlannerPost, UserProfile, SavedItem, BrandProfile, PostMetric } from './types';
import { Dashboard } from './components/Dashboard';
import { StrategyHub } from './components/StrategyHub';
import { ContentToolkit } from './components/ContentToolkit';
import { VisualPlanner } from './components/VisualPlanner';
import { ContentCalendar } from './components/ContentCalendar';
import { Assistant } from './components/Assistant';
import { ProfileView } from './components/ProfileView';
import { SettingsView } from './components/SettingsView';
import { BillingView } from './components/BillingView';
import { ToastProvider, useToast } from './components/Toast';
import { Instagram, Menu, X, LogIn, Moon, Sun, ChevronDown, LogOut, User, Settings, ArrowLeft, PlusCircle, Check } from 'lucide-react';
import { storageService } from './services/storage';
import { api, MOCK_POSTS_DEFAULT, MOCK_BRANDS } from './services/api';

// Inner component to use toast context
const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const [isBrandSwitcherOpen, setIsBrandSwitcherOpen] = useState(false);
  const { showToast } = useToast();
  
  // Initialize state from storage or API defaults
  const [posts, setPosts] = useState<PlannerPost[]>(() => {
    const saved = storageService.getPosts();
    return saved.length > 0 ? saved : MOCK_POSTS_DEFAULT;
  });
  
  const [user, setUser] = useState<UserProfile | null>(() => storageService.getUser());
  const [activeBrandId, setActiveBrandId] = useState<string>('brand_1');

  const [savedItems, setSavedItems] = useState<SavedItem[]>(() => storageService.getSavedItems());
  const [darkMode, setDarkMode] = useState(() => storageService.getTheme());

  const profileMenuRef = useRef<HTMLDivElement>(null);
  const brandSwitcherRef = useRef<HTMLDivElement>(null);

  // Derived state for the current active brand's posts
  const activeBrand = user?.brands.find(b => b.id === activeBrandId) || MOCK_BRANDS[0];
  const activeBrandPosts = useMemo(() => posts.filter(p => p.brandId === activeBrandId), [posts, activeBrandId]);

  // Wrapper to update posts only for the active brand while preserving others
  const handleUpdateActivePosts = (newPostsOrUpdater: React.SetStateAction<PlannerPost[]>) => {
    setPosts(prevAllPosts => {
      // Determine the new list of posts for the active brand
      const currentActivePosts = prevAllPosts.filter(p => p.brandId === activeBrandId);
      const newActivePosts = typeof newPostsOrUpdater === 'function' 
        ? newPostsOrUpdater(currentActivePosts) 
        : newPostsOrUpdater;
      
      // Ensure all new posts have the correct brandId
      const taggedNewPosts = newActivePosts.map(p => ({ ...p, brandId: activeBrandId }));

      // Merge: Keep posts from other brands, replace posts from active brand
      const otherPosts = prevAllPosts.filter(p => p.brandId !== activeBrandId);
      return [...otherPosts, ...taggedNewPosts];
    });
  };

  const handleUpdateBrand = (brandId: string, updates: Partial<BrandProfile>) => {
      if (!user) return;
      
      const updatedBrands = user.brands.map(b => 
          b.id === brandId ? { ...b, ...updates } : b
      );
      
      const updatedUser = { ...user, brands: updatedBrands };
      setUser(updatedUser);
      storageService.saveUser(updatedUser);
  };

  // Persistence Effects
  useEffect(() => {
    storageService.savePosts(posts);
  }, [posts]);

  useEffect(() => {
    if (user) storageService.saveUser(user);
  }, [user]);

  useEffect(() => {
    storageService.saveSavedItems(savedItems);
  }, [savedItems]);

  useEffect(() => {
    storageService.saveTheme(darkMode);
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Close menus when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target as Node)) {
        setIsProfileMenuOpen(false);
      }
      if (brandSwitcherRef.current && !brandSwitcherRef.current.contains(event.target as Node)) {
        setIsBrandSwitcherOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleConnect = async () => {
    try {
        // API call is handled in Dashboard, but we set the user here
        const fetchedUser = await api.auth.login();
        setUser(fetchedUser);
        showToast('Successfully connected to Instagram!', 'success');
    } catch (error) {
        showToast('Failed to connect. Please try again.', 'error');
    }
  };

  const handleLogout = () => {
    setUser(null);
    storageService.removeUser();
    setIsProfileMenuOpen(false);
    setIsMobileMenuOpen(false);
    setCurrentView(AppView.DASHBOARD);
    showToast('Signed out successfully.', 'info');
  };

  const handleUpdateUser = (updatedUser: UserProfile) => {
      setUser(updatedUser);
      storageService.saveUser(updatedUser);
  };

  const toggleDarkMode = () => {
      setDarkMode(!darkMode);
  };

  const renderView = () => {
    // If not logged in and trying to access restricted views, default to dashboard
    if (!user && (currentView === AppView.PROFILE || currentView === AppView.SETTINGS || currentView === AppView.BILLING)) {
        return <Dashboard user={user} onConnect={handleConnect} />;
    }

    switch (currentView) {
      case AppView.DASHBOARD: return <Dashboard user={user} brand={activeBrand} onConnect={handleConnect} onUpdateBrand={handleUpdateBrand} />;
      case AppView.STRATEGY: return <StrategyHub brand={activeBrand} onUpdateBrand={handleUpdateBrand} />;
      case AppView.TOOLKIT: return <ContentToolkit savedItems={savedItems} setSavedItems={setSavedItems} />;
      case AppView.CALENDAR: return <ContentCalendar posts={activeBrandPosts} setPosts={handleUpdateActivePosts} />;
      case AppView.PLANNER: 
        return (
          <VisualPlanner 
            posts={activeBrandPosts} 
            setPosts={handleUpdateActivePosts} 
            brandName={activeBrand.username}
            brandImage={activeBrand.logoUrl}
          />
        );
      case AppView.ASSISTANT: return <Assistant />;
      case AppView.PROFILE: 
        return user ? <ProfileView user={user} onUpdateUser={handleUpdateUser} /> : <Dashboard user={user} onConnect={handleConnect} />;
      case AppView.SETTINGS: 
        return user ? <SettingsView darkMode={darkMode} toggleDarkMode={toggleDarkMode} user={user} onLogout={handleLogout} onNavigate={setCurrentView} /> : <Dashboard user={user} onConnect={handleConnect} />;
      case AppView.BILLING:
        return user ? <BillingView onBack={() => setCurrentView(AppView.SETTINGS)} /> : <Dashboard user={user} onConnect={handleConnect} />;
      default: return <Dashboard user={user} onConnect={handleConnect} />;
    }
  };

  const getPageTitle = () => {
      if (currentView === AppView.PROFILE) return 'Your Profile';
      if (currentView === AppView.SETTINGS) return 'Account Settings';
      if (currentView === AppView.BILLING) return 'Billing & Subscription';
      return NAV_ITEMS.find(n => n.id === currentView)?.label;
  };

  return (
      <div className={`flex h-screen bg-[#fafafa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-hidden font-sans transition-colors duration-200`}>
        {/* Sidebar Navigation (Desktop) */}
        <aside className="hidden md:flex w-64 flex-col bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-800 h-full transition-colors z-20">
          
          {/* Brand Switcher Header */}
          <div className="p-4">
            <div className="relative" ref={brandSwitcherRef}>
                <button 
                    onClick={() => setIsBrandSwitcherOpen(!isBrandSwitcherOpen)}
                    className="w-full flex items-center justify-between p-2 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-100 dark:hover:border-gray-700"
                >
                    <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                              <img src={activeBrand.logoUrl} alt={activeBrand.name} className="w-full h-full object-cover"/>
                          </div>
                          <div className="text-left overflow-hidden">
                              <div className="font-bold text-sm text-gray-900 dark:text-white truncate max-w-[120px]">{activeBrand.name}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">Pro Plan</div>
                          </div>
                    </div>
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                </button>

                {/* Dropdown */}
                {isBrandSwitcherOpen && (
                    <div className="absolute top-full left-0 w-full mt-2 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 z-50 overflow-hidden animate-fadeIn">
                        <div className="p-2 space-y-1">
                            <div className="px-3 py-2 text-xs font-bold text-gray-400 uppercase tracking-wider">Your Brands</div>
                            {user?.brands.map(brand => (
                                <button 
                                    key={brand.id}
                                    onClick={() => { setActiveBrandId(brand.id); setIsBrandSwitcherOpen(false); }}
                                    className={`w-full flex items-center gap-3 p-2 rounded-lg transition-colors ${
                                        activeBrandId === brand.id 
                                        ? 'bg-pink-50 dark:bg-pink-900/20 text-pink-700 dark:text-pink-300' 
                                        : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                                    }`}
                                >
                                    <div className="w-8 h-8 rounded-md overflow-hidden bg-gray-200">
                                        <img src={brand.logoUrl} alt={brand.name} className="w-full h-full object-cover"/>
                                    </div>
                                    <span className="text-sm font-medium truncate">{brand.name}</span>
                                    {activeBrandId === brand.id && <Check className="w-4 h-4 ml-auto" />}
                                </button>
                            ))}
                            <div className="h-px bg-gray-100 dark:bg-gray-800 my-1"></div>
                            <button className="w-full flex items-center gap-3 p-2 rounded-lg text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200 transition-colors">
                                <div className="w-8 h-8 rounded-md border border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center">
                                    <PlusCircle className="w-4 h-4" />
                                </div>
                                <span className="text-sm font-medium">Add Brand</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>
          </div>

          <nav className="flex-1 px-4 py-2 space-y-1">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const isActive = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setCurrentView(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group ${
                    isActive 
                      ? 'bg-gray-900 dark:bg-gray-800 text-white shadow-md' 
                      : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-gray-200'
                  }`}
                >
                  <Icon className={`w-5 h-5 ${isActive ? 'text-pink-400' : 'text-gray-400 dark:text-gray-500 group-hover:text-gray-600 dark:group-hover:text-gray-300'}`} />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-6 border-t border-gray-100 dark:border-gray-800 space-y-4">
              <button 
                  onClick={toggleDarkMode}
                  className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-800 rounded-lg text-sm font-medium text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                  <span className="flex items-center gap-2">
                      {darkMode ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      {darkMode ? 'Dark Mode' : 'Light Mode'}
                  </span>
              </button>

              <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 text-center transition-colors">
                  <p className="text-xs text-gray-400 mb-2">Powered by</p>
                  <div className="text-sm font-bold text-gray-700 dark:text-gray-200 flex items-center justify-center gap-1">
                      Google Gemini <span className="text-[10px] bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-200 px-1.5 py-0.5 rounded">AI</span>
                  </div>
              </div>
          </div>
        </aside>

        {/* Mobile Header & Menu Overlay */}
        <div className="md:hidden fixed top-0 left-0 w-full z-50">
          <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 p-4 flex justify-between items-center shadow-sm transition-colors">
              <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg overflow-hidden border border-gray-200 dark:border-gray-700">
                      <img src={activeBrand.logoUrl} alt={activeBrand.name} className="w-full h-full object-cover"/>
                  </div>
                  <span className="font-bold text-sm dark:text-white truncate max-w-[150px]">{activeBrand.name}</span>
              </div>
              <div className="flex items-center gap-2">
                  <button 
                      onClick={toggleDarkMode}
                      className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
                  >
                      {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                  </button>
                  <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="p-2 text-gray-600 dark:text-gray-300">
                      {isMobileMenuOpen ? <X /> : <Menu />}
                  </button>
              </div>
          </div>

          {isMobileMenuOpen && (
              <div className="absolute top-full left-0 w-full bg-white/95 dark:bg-gray-900/95 backdrop-blur-xl border-b border-gray-200 dark:border-gray-800 shadow-2xl p-4 flex flex-col gap-2 transition-all animate-fadeIn max-h-[85vh] overflow-y-auto border-t border-gray-100 dark:border-gray-800">
                  <div className="mb-4">
                      <div className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2 px-2">Switch Brand</div>
                      <div className="flex gap-2 overflow-x-auto pb-2">
                          {user?.brands.map(brand => (
                              <button 
                                  key={brand.id}
                                  onClick={() => { setActiveBrandId(brand.id); setIsMobileMenuOpen(false); }}
                                  className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-colors whitespace-nowrap ${
                                      activeBrandId === brand.id 
                                      ? 'bg-pink-50 dark:bg-pink-900/20 border-pink-200 dark:border-pink-800 text-pink-700 dark:text-pink-300' 
                                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700'
                                  }`}
                              >
                                  <img src={brand.logoUrl} className="w-5 h-5 rounded-full" alt="" />
                                  <span className="text-sm font-medium">{brand.name}</span>
                              </button>
                          ))}
                      </div>
                  </div>
                  
                  {NAV_ITEMS.map((item) => (
                      <button
                          key={item.id}
                          onClick={() => { setCurrentView(item.id); setIsMobileMenuOpen(false); }}
                          className={`w-full flex items-center gap-3 px-4 py-4 rounded-xl ${
                          currentView === item.id 
                              ? 'bg-gray-900 dark:bg-gray-800 text-white' 
                              : 'text-gray-600 dark:text-gray-400'
                          }`}
                      >
                          <item.icon className="w-5 h-5" />
                          {item.label}
                      </button>
                  ))}
                  
                  {user && (
                    <>
                      <div className="h-px bg-gray-100 dark:bg-gray-800 my-2"></div>
                      <div className="px-4 py-2">
                        <button 
                          onClick={() => { setCurrentView(AppView.PROFILE); setIsMobileMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 transition-colors mb-1 rounded-lg"
                        >
                          <User className="w-5 h-5 text-gray-400" /> Profile
                        </button>
                        <button 
                          onClick={() => { setCurrentView(AppView.SETTINGS); setIsMobileMenuOpen(false); }}
                          className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 transition-colors mb-2 rounded-lg"
                        >
                          <Settings className="w-5 h-5 text-gray-400" /> Settings
                        </button>
                        <button 
                          onClick={handleLogout}
                          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-600 bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20 transition-colors"
                        >
                          <LogOut className="w-5 h-5" />
                          Sign Out
                        </button>
                      </div>
                    </>
                  )}
              </div>
          )}
        </div>

        {/* Main Content Area */}
        <main className="flex-1 h-full overflow-hidden flex flex-col md:pt-0 pt-16">
          <header className="hidden md:flex justify-between items-center px-8 py-5 bg-[#fafafa] dark:bg-gray-950 transition-colors">
              <div className="flex items-center gap-4">
                  {(currentView === AppView.PROFILE || currentView === AppView.SETTINGS || currentView === AppView.BILLING) && (
                      <button 
                          onClick={() => {
                              if (currentView === AppView.BILLING) setCurrentView(AppView.SETTINGS);
                              else setCurrentView(AppView.DASHBOARD);
                          }} 
                          className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-600 dark:text-gray-300 transition-colors"
                      >
                          <ArrowLeft className="w-5 h-5" />
                      </button>
                  )}
                  <h2 className="text-xl font-bold text-gray-800 dark:text-white">
                      {getPageTitle()}
                  </h2>
              </div>
              
              <div className="flex items-center gap-4">
                  {user ? (
                      <div className="relative" ref={profileMenuRef}>
                        <button 
                          onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                          className="flex items-center gap-3 hover:bg-gray-100 dark:hover:bg-gray-800 p-2 pl-3 pr-2 rounded-xl transition-all border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                        >
                          <div className="text-right">
                              <div className="text-sm font-bold text-gray-900 dark:text-white">@{user.username}</div>
                              <div className="text-xs text-gray-500 dark:text-gray-400">Account</div>
                          </div>
                          <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-700 border-2 border-white dark:border-gray-800 shadow-sm overflow-hidden p-[1px]">
                              <img src={user.profilePic} alt="User" className="w-full h-full object-cover rounded-full"/>
                          </div>
                          <ChevronDown className={`w-4 h-4 text-gray-400 transition-transform ${isProfileMenuOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isProfileMenuOpen && (
                          <div className="absolute right-0 top-full mt-2 w-56 bg-white dark:bg-gray-900 rounded-xl shadow-xl border border-gray-100 dark:border-gray-800 py-2 z-50 animate-fadeIn">
                              <div className="px-4 py-3 border-b border-gray-100 dark:border-gray-800 mb-2">
                                  <p className="text-sm font-medium text-gray-900 dark:text-white">Signed in as</p>
                                  <p className="text-sm font-bold text-gray-900 dark:text-white truncate">@{user.username}</p>
                              </div>
                              
                              <button 
                                  onClick={() => { setCurrentView(AppView.PROFILE); setIsProfileMenuOpen(false); }}
                                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 transition-colors"
                              >
                                  <User className="w-4 h-4 text-gray-500" />
                                  Your Profile
                              </button>
                              <button 
                                  onClick={() => { setCurrentView(AppView.SETTINGS); setIsProfileMenuOpen(false); }}
                                  className="w-full text-left px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 flex items-center gap-3 transition-colors"
                              >
                                  <Settings className="w-4 h-4 text-gray-500" />
                                  Account Settings
                              </button>
                              
                              <div className="border-t border-gray-100 dark:border-gray-800 my-2"></div>
                              
                              <button 
                                  onClick={handleLogout}
                                  className="w-full text-left px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 flex items-center gap-3 transition-colors"
                              >
                                  <LogOut className="w-4 h-4" />
                                  Sign Out
                              </button>
                          </div>
                        )}
                      </div>
                  ) : (
                      <button 
                          onClick={handleConnect}
                          className="flex items-center gap-2 px-4 py-2 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-lg text-sm font-medium hover:bg-black dark:hover:bg-gray-100 transition-colors"
                      >
                          <LogIn className="w-4 h-4" />
                          Log In
                      </button>
                  )}
              </div>
          </header>

          <div className="flex-1 overflow-y-auto px-4 md:px-8 pb-8">
              <div className="max-w-6xl mx-auto h-full">
                  {renderView()}
              </div>
          </div>
        </main>
      </div>
  );
}

export const App: React.FC = () => {
  return (
    <ToastProvider>
        <AppContent />
    </ToastProvider>
  )
}