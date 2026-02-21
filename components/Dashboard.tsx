import React, { useState, useMemo, useEffect } from 'react';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { 
  ArrowUpRight, 
  ArrowDownRight, 
  Users, 
  Eye, 
  Heart, 
  Activity, 
  Instagram, 
  CheckCircle2, 
  Bookmark, 
  Edit2,
  X,
  Save,
  Image as ImageIcon,
  Loader2
} from 'lucide-react';
import { UserProfile, PostMetric, AudienceData, BrandProfile, BrandMetrics } from '../types';
import { useToast } from './Toast';
import { api } from '../services/api';

interface DashboardProps {
  user: UserProfile | null;
  brand?: BrandProfile;
  onConnect: () => void;
  onUpdateBrand?: (brandId: string, updates: Partial<BrandProfile>) => void;
}

type TimeRange = '7d' | '30d' | '90d';

export const Dashboard: React.FC<DashboardProps> = ({ user, brand, onConnect, onUpdateBrand }) => {
  const [isConnecting, setIsConnecting] = useState(false);
  const [timeRange, setTimeRange] = useState<TimeRange>('7d');
  const [chartMetric, setChartMetric] = useState<'reach' | 'followers'>('reach');
  const [isEditingMetrics, setIsEditingMetrics] = useState(false);
  const [activeTab, setActiveTab] = useState<'stats' | 'posts'>('stats');
  const { showToast } = useToast();

  // Async Data State
  const [growthData, setGrowthData] = useState<any[] | null>(null);
  const [audienceData, setAudienceData] = useState<AudienceData | null>(null);
  const [loadingCharts, setLoadingCharts] = useState(false);

  // Metrics Form State
  const [editFollowers, setEditFollowers] = useState(0);
  const [editReach, setEditReach] = useState(0);
  const [editEngagement, setEditEngagement] = useState(0);
  const [editImpressions, setEditImpressions] = useState(0);
  
  // Top Posts Form State
  const [editPosts, setEditPosts] = useState<PostMetric[]>([]);

  const brandMetrics = useMemo(() => {
      if (brand && brand.metrics) return brand.metrics;
      // Default fallback
      return { followers: 0, reach: 0, engagement: 0, impressions: 0 };
  }, [brand]);

  const topPosts = useMemo(() => {
      return brand?.topPosts || [];
  }, [brand]);

  // Fetch chart data when brand or time range changes
  useEffect(() => {
      if (brand) {
          setLoadingCharts(true);
          Promise.all([
              api.insights.getGrowth(brand.id, timeRange),
              api.insights.getAudience(brand.id)
          ]).then(([growth, audience]) => {
              setGrowthData(growth[0]); // API simulated returns [data]
              setAudienceData(audience);
              setLoadingCharts(false);
          }).catch(err => {
              console.error(err);
              setLoadingCharts(false);
          });
      }
  }, [brand, timeRange]);

  const handleConnectClick = async () => {
    setIsConnecting(true);
    // Simulate slight delay before the actual API call in parent triggers
    await new Promise(resolve => setTimeout(resolve, 800));
    onConnect(); // This calls api.auth.login() in App.tsx
    // Connecting state is reset when user prop updates or component re-renders
  };

  const handleOpenEdit = () => {
      setEditFollowers(brandMetrics.followers);
      setEditReach(brandMetrics.reach);
      setEditEngagement(brandMetrics.engagement);
      setEditImpressions(brandMetrics.impressions);
      setEditPosts(topPosts.length > 0 ? [...topPosts] : []);
      setActiveTab('stats');
      setIsEditingMetrics(true);
  };

  const handleSaveMetrics = () => {
      if (brand && onUpdateBrand) {
          onUpdateBrand(brand.id, {
              metrics: {
                  followers: Number(editFollowers),
                  reach: Number(editReach),
                  engagement: Number(editEngagement),
                  impressions: Number(editImpressions)
              },
              topPosts: editPosts
          });
          setIsEditingMetrics(false);
          showToast('Analytics & Posts updated successfully!', 'success');
      }
  };

  const handlePostChange = (index: number, field: keyof PostMetric, value: string | number) => {
      const newPosts = [...editPosts];
      newPosts[index] = { ...newPosts[index], [field]: value };
      setEditPosts(newPosts);
  };

  // Helper to format large numbers
  const formatNumber = (num: number) => {
      if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
      if (num >= 1000) return (num / 1000).toFixed(1) + 'k';
      return num.toLocaleString();
  };

  if (!user || !brand) {
    return (
        <div className="flex flex-col items-center justify-center min-h-[600px] text-center space-y-6 animate-fadeIn relative overflow-hidden p-8 rounded-3xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 shadow-sm transition-colors">
            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none">
                <div className="absolute top-10 left-10 w-32 h-32 bg-pink-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-10 w-40 h-40 bg-purple-500 rounded-full blur-3xl"></div>
            </div>

            <div className="w-20 h-20 bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 rounded-2xl flex items-center justify-center text-white shadow-xl mb-4 transform -rotate-6">
                <Instagram className="w-10 h-10" />
            </div>

            <div className="max-w-md space-y-3 z-10">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Connect your Instagram</h1>
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                    Unlock your real-time analytics, AI-powered insights, and personalized growth strategy.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 w-full max-w-2xl mt-8 mb-8 z-10">
                {[
                    { label: 'Deep Analytics', icon: Activity },
                    { label: 'Follower Insights', icon: Users },
                    { label: 'Engagement Data', icon: Heart },
                ].map((item, i) => (
                    <div key={i} className="bg-gray-50 dark:bg-gray-800 p-4 rounded-xl border border-gray-100 dark:border-gray-700 flex flex-col items-center gap-2">
                        <item.icon className="w-6 h-6 text-gray-400 dark:text-gray-500" />
                        <span className="font-semibold text-gray-600 dark:text-gray-300">{item.label}</span>
                    </div>
                ))}
            </div>

            <button 
                onClick={handleConnectClick}
                disabled={isConnecting}
                className="group relative flex items-center gap-3 bg-[#0095F6] hover:bg-[#0085e0] text-white px-8 py-4 rounded-xl font-bold text-lg transition-all shadow-lg shadow-blue-200 dark:shadow-blue-900/20 z-10 disabled:opacity-70"
            >
                {isConnecting ? (
                    <>
                        <Loader2 className="w-5 h-5 animate-spin" />
                        Connecting...
                    </>
                ) : (
                    <>
                        <Instagram className="w-5 h-5" />
                        Log in with Instagram
                    </>
                )}
            </button>
        </div>
    );
  }

  return (
    <div className="space-y-6 animate-fadeIn pb-10">
      
      {/* Edit Metrics Modal */}
      {isEditingMetrics && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
              <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-2xl overflow-hidden animate-scaleIn flex flex-col max-h-[90vh]">
                  <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                      <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                          <Edit2 className="w-5 h-5 text-pink-500" />
                          Manual Data Input
                      </h3>
                      <button onClick={() => setIsEditingMetrics(false)} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                          <X className="w-5 h-5 text-gray-500" />
                      </button>
                  </div>
                  
                  <div className="flex border-b border-gray-100 dark:border-gray-800">
                      <button 
                        onClick={() => setActiveTab('stats')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'stats' ? 'border-pink-500 text-pink-600 dark:text-pink-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                      >
                          Key Stats
                      </button>
                      <button 
                        onClick={() => setActiveTab('posts')}
                        className={`flex-1 py-3 text-sm font-medium transition-colors border-b-2 ${activeTab === 'posts' ? 'border-pink-500 text-pink-600 dark:text-pink-400' : 'border-transparent text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'}`}
                      >
                          Top Content
                      </button>
                  </div>

                  <div className="p-6 overflow-y-auto custom-scrollbar flex-1">
                      {activeTab === 'stats' ? (
                          <div className="space-y-4">
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                Manually update your key performance indicators to track your growth accurately.
                            </p>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Followers</label>
                                    <input 
                                        type="number"
                                        value={editFollowers}
                                        onChange={(e) => setEditFollowers(Number(e.target.value))}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Reach</label>
                                    <input 
                                        type="number"
                                        value={editReach}
                                        onChange={(e) => setEditReach(Number(e.target.value))}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Engagement (%)</label>
                                    <input 
                                        type="number"
                                        step="0.1"
                                        value={editEngagement}
                                        onChange={(e) => setEditEngagement(Number(e.target.value))}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Impressions</label>
                                    <input 
                                        type="number"
                                        value={editImpressions}
                                        onChange={(e) => setEditImpressions(Number(e.target.value))}
                                        className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none"
                                    />
                                </div>
                            </div>
                          </div>
                      ) : (
                          <div className="space-y-6">
                              <p className="text-sm text-gray-600 dark:text-gray-300 mb-2">
                                  Track specific top performing posts manually by inputting their metrics.
                              </p>
                              {editPosts.map((post, idx) => (
                                  <div key={post.id} className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700">
                                      <h4 className="text-xs font-bold text-gray-400 uppercase mb-3">Post #{idx + 1}</h4>
                                      <div className="flex gap-4 mb-4">
                                          <div className="w-16 h-16 rounded-lg bg-gray-200 dark:bg-gray-700 overflow-hidden shrink-0">
                                              <img src={post.imageUrl} className="w-full h-full object-cover" alt="" />
                                          </div>
                                          <div className="flex-1">
                                               <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Caption</label>
                                               <input 
                                                  type="text" 
                                                  value={post.caption}
                                                  onChange={(e) => handlePostChange(idx, 'caption', e.target.value)}
                                                  className="w-full p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                                               />
                                          </div>
                                      </div>
                                      <div className="grid grid-cols-3 gap-2">
                                          <div>
                                              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Likes</label>
                                              <input 
                                                  type="number" 
                                                  value={post.likes}
                                                  onChange={(e) => handlePostChange(idx, 'likes', Number(e.target.value))}
                                                  className="w-full p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                                              />
                                          </div>
                                          <div>
                                              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Reach</label>
                                              <input 
                                                  type="number" 
                                                  value={post.reach}
                                                  onChange={(e) => handlePostChange(idx, 'reach', Number(e.target.value))}
                                                  className="w-full p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                                              />
                                          </div>
                                          <div>
                                              <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Saves</label>
                                              <input 
                                                  type="number" 
                                                  value={post.saves}
                                                  onChange={(e) => handlePostChange(idx, 'saves', Number(e.target.value))}
                                                  className="w-full p-2 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg text-xs"
                                              />
                                          </div>
                                      </div>
                                  </div>
                              ))}
                          </div>
                      )}
                  </div>

                  <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 shrink-0">
                      <button 
                          onClick={handleSaveMetrics}
                          className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all flex items-center justify-center gap-2"
                      >
                          <Save className="w-4 h-4" /> Save Changes
                      </button>
                  </div>
              </div>
          </div>
      )}

      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
                <img src={brand.logoUrl} alt={brand.name} className="w-full h-full rounded-full border-2 border-white dark:border-gray-800 object-cover" />
            </div>
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{brand.name}</h1>
                <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                    <span className="font-semibold">@{brand.username}</span>
                    <span className="text-gray-300 dark:text-gray-600">•</span>
                    <span className="bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded text-xs">{brand.niche}</span>
                </div>
            </div>
        </div>
        
        <div className="flex items-center gap-3">
            <div className="flex bg-gray-50 dark:bg-gray-800 p-1 rounded-xl border border-gray-100 dark:border-gray-700">
                {(['7d', '30d', '90d'] as TimeRange[]).map((range) => (
                    <button
                        key={range}
                        onClick={() => setTimeRange(range)}
                        className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                            timeRange === range 
                            ? 'bg-gray-900 dark:bg-gray-600 text-white shadow-sm' 
                            : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                        }`}
                    >
                        {range === '7d' ? '7 Days' : range === '30d' ? '30 Days' : '90 Days'}
                    </button>
                ))}
            </div>
            <button 
                onClick={handleOpenEdit}
                className="p-2.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-300 transition-colors"
                title="Edit Stats"
            >
                <Edit2 className="w-5 h-5" />
            </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
        { label: 'Total Followers', value: brandMetrics.followers, icon: Users, color: 'text-blue-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
        { label: 'Accounts Reached', value: brandMetrics.reach, icon: Eye, color: 'text-green-500', bg: 'bg-green-50 dark:bg-green-900/20' },
        { label: 'Engagement Rate', value: brandMetrics.engagement + '%', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
        { label: 'Impressions', value: brandMetrics.impressions, icon: Heart, color: 'text-pink-500', bg: 'bg-pink-50 dark:bg-pink-900/20' },
        ].map((stat, i) => (
        <div key={i} className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 hover:border-pink-100 dark:hover:border-pink-900/30 transition-all">
            <div className="flex justify-between items-start mb-4">
            <div className={`p-2 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-5 h-5 ${stat.color}`} />
            </div>
            <div className={`flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400`}>
                <ArrowUpRight className="w-3 h-3" />
                <span className="hidden sm:inline">Active</span>
            </div>
            </div>
            <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1 tracking-tight">
                {typeof stat.value === 'number' ? formatNumber(stat.value) : stat.value}
            </div>
            <div className="text-sm text-gray-500 dark:text-gray-400">{stat.label}</div>
        </div>
        ))}
      </div>

      {/* Main Growth Chart */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800">
        <div className="flex justify-between items-center mb-6">
            <div>
                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Growth Overview</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">Track your performance over time</p>
            </div>
            <div className="flex bg-gray-50 dark:bg-gray-800 p-1 rounded-lg border border-gray-200 dark:border-gray-700">
                <button 
                    onClick={() => setChartMetric('reach')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${chartMetric === 'reach' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                    Reach
                </button>
                <button 
                    onClick={() => setChartMetric('followers')}
                    className={`px-3 py-1 rounded-md text-xs font-medium transition-colors ${chartMetric === 'followers' ? 'bg-white dark:bg-gray-700 shadow text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}
                >
                    Followers
                </button>
            </div>
        </div>
        <div className="h-[300px] w-full flex items-center justify-center">
            {loadingCharts ? (
                <div className="flex flex-col items-center gap-2 text-gray-400">
                    <Loader2 className="w-8 h-8 animate-spin text-pink-500" />
                    <span className="text-xs">Loading Data...</span>
                </div>
            ) : growthData ? (
                <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={growthData}>
                    <defs>
                    <linearGradient id="colorMetric" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={chartMetric === 'reach' ? '#ec4899' : '#3b82f6'} stopOpacity={0.2}/>
                        <stop offset="95%" stopColor={chartMetric === 'reach' ? '#ec4899' : '#3b82f6'} stopOpacity={0}/>
                    </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--tw-prose-invert-td-border, #f3f4f6)" opacity={0.3} />
                    <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#9ca3af', fontSize: 12}} 
                        dy={10} 
                    />
                    <YAxis 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{fill: '#9ca3af', fontSize: 12}} 
                    />
                    <Tooltip 
                        contentStyle={{
                            borderRadius: '12px', 
                            border: 'none', 
                            boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)', 
                            backgroundColor: 'rgba(255, 255, 255, 0.95)',
                            color: '#1f2937'
                        }}
                        cursor={{stroke: '#ec4899', strokeWidth: 1, strokeDasharray: '4 4'}}
                    />
                    <Area 
                        type="monotone" 
                        dataKey={chartMetric} 
                        stroke={chartMetric === 'reach' ? '#ec4899' : '#3b82f6'} 
                        strokeWidth={3}
                        fillOpacity={1} 
                        fill="url(#colorMetric)" 
                        animationDuration={1500}
                    />
                </AreaChart>
                </ResponsiveContainer>
            ) : (
                <div className="text-gray-400 text-sm">No data available</div>
            )}
        </div>
      </div>

      {/* Demographics & Top Posts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Top Posts Section */}
        <div className="lg:col-span-2 bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col">
            <div className="p-6 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <h3 className="font-bold text-lg text-gray-800 dark:text-white flex items-center gap-2">
                    <Heart className="w-5 h-5 text-pink-500" /> Top Performing Posts
                </h3>
                <button onClick={handleOpenEdit} className="text-sm text-pink-500 font-medium hover:text-pink-600">Update Posts</button>
            </div>
            <div className="flex-1 overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-gray-50 dark:bg-gray-800/50">
                        <tr>
                            <th className="p-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">Post</th>
                            <th className="p-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase text-center">Reach</th>
                            <th className="p-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase text-center">Likes</th>
                            <th className="p-4 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase text-center">Saves</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                        {topPosts.length > 0 ? topPosts.map((post) => (
                            <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors">
                                <td className="p-4">
                                    <div className="flex items-center gap-3">
                                        <img src={post.imageUrl} className="w-10 h-10 rounded-lg object-cover bg-gray-200" alt="post" />
                                        <div className="max-w-[180px]">
                                            <p className="text-sm font-medium text-gray-900 dark:text-white truncate">{post.caption}</p>
                                            <p className="text-xs text-gray-500 dark:text-gray-400">{post.date}</p>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <span className="text-sm font-bold text-gray-700 dark:text-gray-300">{(post.reach / 1000).toFixed(1)}k</span>
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-1 text-sm text-gray-700 dark:text-gray-300">
                                        <Heart className="w-3 h-3 text-red-500 fill-red-500" /> {post.likes}
                                    </div>
                                </td>
                                <td className="p-4 text-center">
                                    <div className="flex items-center justify-center gap-1 text-sm text-gray-700 dark:text-gray-300">
                                        <Bookmark className="w-3 h-3 text-gray-400" /> {post.saves}
                                    </div>
                                </td>
                            </tr>
                        )) : (
                            <tr>
                                <td colSpan={4} className="p-8 text-center text-gray-500">
                                    No top posts found. Click "Update Posts" to add some.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>

        {/* Audience Demographics */}
        <div className="space-y-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 h-full">
                <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-6">Audience</h3>
                
                {/* Gender Chart */}
                <div className="mb-8">
                    <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-4">Gender Distribution</h4>
                    <div className="h-[180px] relative flex items-center justify-center">
                         {loadingCharts ? (
                             <Loader2 className="w-6 h-6 animate-spin text-pink-500" />
                         ) : audienceData ? (
                            <>
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={audienceData.gender}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={50}
                                            outerRadius={70}
                                            paddingAngle={5}
                                            dataKey="value"
                                        >
                                            {audienceData.gender.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} strokeWidth={0} />
                                            ))}
                                        </Pie>
                                        <Tooltip 
                                            contentStyle={{borderRadius: '8px', border: 'none', backgroundColor: '#fff', color: '#000'}}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* Custom Legend */}
                                <div className="absolute -bottom-5 left-0 right-0 flex justify-center gap-4">
                                    {audienceData.gender.map((item) => (
                                        <div key={item.name} className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-300">
                                            <div className="w-2 h-2 rounded-full" style={{backgroundColor: item.color}} />
                                            {item.name} {item.value}%
                                        </div>
                                    ))}
                                </div>
                            </>
                         ) : null}
                    </div>
                </div>

                {/* Age Chart */}
                <div>
                     <h4 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-4">Age Range</h4>
                     <div className="h-[150px] flex items-center justify-center">
                        {loadingCharts ? (
                             <Loader2 className="w-6 h-6 animate-spin text-purple-500" />
                        ) : audienceData ? (
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={audienceData.age} layout="vertical" margin={{ left: 0, right: 20 }}>
                                    <XAxis type="number" hide />
                                    <YAxis dataKey="name" type="category" width={40} tick={{fontSize: 11, fill: '#9ca3af'}} axisLine={false} tickLine={false} />
                                    <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px', border: 'none'}} />
                                    <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={12} />
                                </BarChart>
                            </ResponsiveContainer>
                        ) : null}
                     </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};