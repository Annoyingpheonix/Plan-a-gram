import React, { useState, useEffect } from 'react';
import { STRATEGY_MODULES } from '../constants';
import { ChevronDown, ChevronUp, BookOpen, Star, TrendingUp, DollarSign, Wand2, Target, Users, Rocket, Loader2, FileText, CheckCircle2, Save } from 'lucide-react';
import { StrategyModule, BrandProfile } from '../types';
import { generateMarketingContent } from '../services/geminiService';
import { useToast } from './Toast';

const CategoryIcon = ({ category }: { category: StrategyModule['category'] }) => {
  switch (category) {
    case 'Foundation': return <BookOpen className="w-5 h-5 text-blue-500" />;
    case 'Content': return <Star className="w-5 h-5 text-purple-500" />;
    case 'Growth': return <TrendingUp className="w-5 h-5 text-green-500" />;
    case 'Monetization': return <DollarSign className="w-5 h-5 text-yellow-500" />;
    default: return <BookOpen className="w-5 h-5" />;
  }
};

interface StrategyHubProps {
    brand?: BrandProfile;
    onUpdateBrand?: (brandId: string, updates: Partial<BrandProfile>) => void;
}

export const StrategyHub: React.FC<StrategyHubProps> = ({ brand, onUpdateBrand }) => {
  const [activeTab, setActiveTab] = useState<'learn' | 'generate'>('learn');
  const [expandedId, setExpandedId] = useState<string | null>('1');
  const { showToast } = useToast();
  
  // Generator State
  const [niche, setNiche] = useState('');
  const [audience, setAudience] = useState('');
  const [goal, setGoal] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedStrategy, setGeneratedStrategy] = useState('');

  // Reset/Prefill when brand changes
  useEffect(() => {
      if (brand) {
          // If the brand has a saved strategy, load it
          if (brand.strategy) {
            setNiche(brand.strategy.niche);
            setAudience(brand.strategy.audience);
            setGoal(brand.strategy.goal);
            setGeneratedStrategy(brand.strategy.content);
          } else {
            // Default prefill
            setNiche(brand.niche || '');
            setAudience('');
            setGoal('');
            setGeneratedStrategy('');
          }
      }
  }, [brand]);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const handleGenerateStrategy = async () => {
    if (!niche || !audience || !goal) return;

    setIsGenerating(true);
    setGeneratedStrategy('');
    showToast('AI is generating your strategy... This may take a moment.', 'info');

    const prompt = `
      Create a comprehensive, custom Instagram Marketing Strategy for the following profile:
      
      - **Brand Name**: ${brand?.name || 'My Brand'}
      - **Niche/Industry**: ${niche}
      - **Target Audience**: ${audience}
      - **Primary Goal**: ${goal}
      
      Please structure the strategy into the following clear sections using Markdown formatting:
      
      1. **Profile Optimization**: Key recommendations for bio, profile pic, and highlights.
      2. **Content Pillars**: 3-4 specific content themes that will resonate with this audience.
      3. **Posting Strategy**: Recommended frequency, formats (Reels vs Static), and timing.
      4. **Engagement & Community**: Tactics to build relationships and increase engagement.
      5. **Growth Tactics**: Specific actionable steps to reach new users (hashtags, collab ideas).
      
      Keep the tone professional yet encouraging. Use bullet points for readability.
    `;

    try {
      const result = await generateMarketingContent(prompt, "You are an expert Instagram Strategist who specializes in creating actionable, high-growth strategies for brands and creators.");
      setGeneratedStrategy(result);
      
      // Auto-save to brand profile
      if (brand && onUpdateBrand) {
          onUpdateBrand(brand.id, {
              strategy: {
                  niche,
                  audience,
                  goal,
                  content: result,
                  lastUpdated: Date.now()
              }
          });
          showToast('Strategy generated and saved successfully!', 'success');
      }
    } catch (error) {
      console.error("Failed to generate strategy", error);
      showToast('Failed to generate strategy. Please try again.', 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn h-full flex flex-col">
      {/* Header & Tabs */}
      <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 transition-colors shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-2">Instagram Strategy Hub</h2>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                    <p>Build your roadmap for</p>
                    {brand && (
                        <span className="inline-flex items-center gap-1.5 bg-gray-100 dark:bg-gray-800 px-2 py-0.5 rounded-md text-sm font-semibold text-gray-900 dark:text-white">
                            <img src={brand.logoUrl} className="w-4 h-4 rounded-full" alt="" />
                            {brand.name}
                        </span>
                    )}
                </div>
            </div>
        </div>

        <div className="flex p-1 bg-gray-100 dark:bg-gray-800 rounded-xl">
            <button
                onClick={() => setActiveTab('learn')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'learn' 
                    ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
            >
                <BookOpen className="w-4 h-4" /> Learning Modules
            </button>
            <button
                onClick={() => setActiveTab('generate')}
                className={`flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-lg text-sm font-bold transition-all ${
                    activeTab === 'generate' 
                    ? 'bg-white dark:bg-gray-700 text-pink-600 dark:text-pink-400 shadow-sm' 
                    : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'
                }`}
            >
                <Wand2 className="w-4 h-4" /> AI Strategy Generator
            </button>
        </div>
      </div>

      {/* Tab Content */}
      <div className="flex-1">
        {activeTab === 'learn' ? (
             <div className="grid gap-4 animate-fadeIn">
                {STRATEGY_MODULES.map((module) => (
                <div key={module.id} className="bg-white dark:bg-gray-900 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 overflow-hidden transition-all duration-300">
                    <button
                    onClick={() => toggleExpand(module.id)}
                    className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                    >
                    <div className="flex items-center gap-4">
                        <div className={`p-2 rounded-lg bg-gray-50 dark:bg-gray-800`}>
                        <CategoryIcon category={module.category} />
                        </div>
                        <div>
                        <h3 className="font-semibold text-gray-800 dark:text-gray-200">{module.title}</h3>
                        <span className="text-xs font-medium text-gray-500 dark:text-gray-500 uppercase tracking-wider">{module.category}</span>
                        </div>
                    </div>
                    {expandedId === module.id ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                    </button>
                    
                    {expandedId === module.id && (
                    <div className="px-5 pb-6 pt-0">
                        <div className="h-px w-full bg-gray-100 dark:bg-gray-800 mb-4" />
                        <div className="prose prose-sm max-w-none text-gray-600 dark:text-gray-400 leading-relaxed whitespace-pre-wrap">
                        {module.content.split('\n').map((line, i) => (
                            <p key={i} className="mb-2">
                                {line.split('**').map((part, index) => 
                                    index % 2 === 1 ? <strong key={index} className="text-gray-900 dark:text-gray-200">{part}</strong> : part
                                )}
                            </p>
                        ))}
                        </div>
                    </div>
                    )}
                </div>
                ))}
            </div>
        ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 h-full animate-fadeIn">
                {/* Input Section */}
                <div className="space-y-6">
                    <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
                         <div className="flex items-center gap-2 mb-6 text-gray-900 dark:text-white">
                            <Target className="w-5 h-5 text-pink-500" />
                            <h3 className="font-bold">Define Your Strategy</h3>
                         </div>
                         
                         <div className="space-y-4">
                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Niche / Industry
                                </label>
                                <div className="relative">
                                    <input 
                                        type="text" 
                                        value={niche}
                                        onChange={(e) => setNiche(e.target.value)}
                                        placeholder="e.g. Sustainable Fashion, SaaS Marketing, Vegan Cooking"
                                        className="w-full pl-4 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                                    />
                                </div>
                             </div>

                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Target Audience
                                </label>
                                <div className="relative">
                                    <div className="absolute top-3.5 left-4 text-gray-400">
                                        <Users className="w-5 h-5" />
                                    </div>
                                    <input 
                                        type="text" 
                                        value={audience}
                                        onChange={(e) => setAudience(e.target.value)}
                                        placeholder="e.g. Busy moms aged 25-40, Small business owners..."
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                                    />
                                </div>
                             </div>

                             <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                    Primary Goal
                                </label>
                                <div className="relative">
                                    <div className="absolute top-3.5 left-4 text-gray-400">
                                        <Rocket className="w-5 h-5" />
                                    </div>
                                    <input 
                                        type="text" 
                                        value={goal}
                                        onChange={(e) => setGoal(e.target.value)}
                                        placeholder="e.g. Grow followers, Drive website sales, Build community"
                                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                                    />
                                </div>
                             </div>
                         </div>
                    </div>

                    <button 
                        onClick={handleGenerateStrategy}
                        disabled={isGenerating || !niche || !audience || !goal}
                        className="w-full py-4 rounded-xl bg-gradient-to-r from-pink-600 to-purple-600 text-white font-bold text-lg shadow-lg shadow-pink-500/20 hover:shadow-pink-500/30 transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
                    >
                        {isGenerating ? (
                            <>
                                <Loader2 className="w-6 h-6 animate-spin" />
                                Generating Strategy...
                            </>
                        ) : (
                            <>
                                <Wand2 className="w-6 h-6" />
                                {generatedStrategy ? 'Regenerate Strategy' : 'Generate Custom Strategy'}
                            </>
                        )}
                    </button>
                    
                    {!generatedStrategy && (
                        <div className="bg-blue-50 dark:bg-blue-900/10 p-4 rounded-xl border border-blue-100 dark:border-blue-900/20 flex items-start gap-3">
                            <div className="bg-blue-100 dark:bg-blue-900/30 p-2 rounded-lg text-blue-600 dark:text-blue-400 shrink-0">
                                <FileText className="w-5 h-5" />
                            </div>
                            <div className="text-sm text-blue-800 dark:text-blue-300">
                                <p className="font-bold mb-1">Pro Tip</p>
                                <p>Be specific with your audience and goals. The more details you provide, the more tailored and actionable your strategy will be.</p>
                            </div>
                        </div>
                    )}
                </div>

                {/* Result Section */}
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex flex-col h-full min-h-[300px] lg:min-h-[500px] overflow-hidden relative">
                     {generatedStrategy ? (
                         <div className="flex-1 flex flex-col h-full animate-fadeIn">
                            <div className="p-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center sticky top-0">
                                <h3 className="font-bold text-gray-900 dark:text-white flex items-center gap-2">
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                    Your Custom Strategy
                                </h3>
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider bg-white dark:bg-gray-700 px-2 py-1 rounded">Auto-Saved</span>
                                </div>
                            </div>
                            <div className="flex-1 overflow-y-auto p-6 custom-scrollbar">
                                <div className="prose prose-pink dark:prose-invert max-w-none">
                                    {generatedStrategy.split('\n').map((line, i) => (
                                        <p key={i} className="mb-2 text-gray-700 dark:text-gray-300 leading-relaxed">
                                            {line.split('**').map((part, index) => 
                                                index % 2 === 1 ? <strong key={index} className="text-gray-900 dark:text-white font-bold">{part}</strong> : part
                                            )}
                                        </p>
                                    ))}
                                </div>
                            </div>
                         </div>
                     ) : (
                         <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400 animate-fadeIn">
                             <div className="w-20 h-20 bg-gray-50 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <Wand2 className="w-8 h-8 text-gray-300 dark:text-gray-600" />
                             </div>
                             <h4 className="text-lg font-bold text-gray-600 dark:text-gray-300 mb-2">Ready to Strategize</h4>
                             <p className="max-w-xs mx-auto text-sm">Fill out the details on the left and click generate to get your custom growth roadmap.</p>
                         </div>
                     )}
                </div>
            </div>
        )}
      </div>
    </div>
  );
};