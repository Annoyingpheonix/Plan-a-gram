import React, { useState } from 'react';
import { generateMarketingContent } from '../services/geminiService';
import { Wand2, Copy, CheckCircle, Loader2, Hash, UserCircle, FileText, Bookmark, Trash2 } from 'lucide-react';
import { SavedItem } from '../types';
import { useToast } from './Toast';

type ToolType = 'bio' | 'caption' | 'ideas' | 'hashtags';

interface ContentToolkitProps {
  savedItems: SavedItem[];
  setSavedItems: React.Dispatch<React.SetStateAction<SavedItem[]>>;
}

export const ContentToolkit: React.FC<ContentToolkitProps> = ({ savedItems, setSavedItems }) => {
  const [activeTool, setActiveTool] = useState<ToolType | 'saved'>('ideas');
  const [topic, setTopic] = useState('');
  const [niche, setNiche] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const { showToast } = useToast();

  const handleGenerate = async () => {
    if (!topic && activeTool !== 'bio') return;
    if (!niche && activeTool === 'bio') return;

    setLoading(true);
    setResult('');
    
    // Show loading toast
    showToast('AI is crafting your content...', 'info');

    let prompt = '';
    let sysInstruction = "You are a world-class Instagram copywriter and strategist.";

    switch (activeTool) {
      case 'bio':
        prompt = `Generate 5 varied, high-converting Instagram bio options for a ${niche} account. 
        Include a hook, a value proposition, and a placeholder for a Call to Action (CTA). 
        Use relevant emojis. Keep each under 150 characters.`;
        break;
      case 'caption':
        prompt = `Write 3 engaging Instagram caption options for a post about "${topic}" in the ${niche || 'general'} niche.
        Option 1: Short & Punchy.
        Option 2: Storytelling/Long-form.
        Option 3: Question/Engagement focused.
        Include a hook at the start of each.`;
        break;
      case 'ideas':
        prompt = `Generate 10 viral content ideas (mix of Reels and Carousels) for a ${niche || topic} account.
        For each idea, specify the format (Reel/Carousel) and the "Hook" text to put on the cover.`;
        break;
      case 'hashtags':
        prompt = `Generate a set of trending, niche-specific hashtags for the ${niche} niche based on the following post caption:\n\n"${topic}"\n\nProvide a mix of broad, niche-specific, and highly targeted hashtags. Format them as a clean list of tags separated by spaces.`;
        break;
    }

    try {
      const generatedText = await generateMarketingContent(prompt, sysInstruction);
      setResult(generatedText);
      showToast('Content generated successfully!', 'success');
    } catch (error) {
      setResult("Error generating content. Please check your API key and try again.");
      showToast('Error generating content', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    showToast('Copied to clipboard!', 'success');
  };

  const handleSave = () => {
      if (activeTool === 'saved' || !result) return;
      
      const newItem: SavedItem = {
          id: Date.now().toString(),
          type: activeTool,
          content: result,
          timestamp: Date.now(),
          niche: niche
      };
      
      setSavedItems([newItem, ...savedItems]);
      showToast('Content saved to library!', 'success');
  };

  const handleDeleteSaved = (id: string) => {
      setSavedItems(savedItems.filter(item => item.id !== id));
      showToast('Item deleted.', 'info');
  };

  const tools = [
    { id: 'ideas', label: 'Content Ideas', icon: Wand2, desc: 'Get viral concepts for Reels & Posts' },
    { id: 'caption', label: 'Caption Writer', icon: FileText, desc: 'Write engaging captions with hooks' },
    { id: 'hashtags', label: 'Hashtag Generator', icon: Hash, desc: 'Find the right tags for reach' },
    { id: 'bio', label: 'Bio Optimizer', icon: UserCircle, desc: 'Perfect your profile first impression' },
  ];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
      {/* Sidebar Tools */}
      <div className="lg:col-span-1 space-y-3">
        <div className="bg-white dark:bg-gray-900 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-800 mb-4 transition-colors">
            <h2 className="font-bold text-gray-800 dark:text-white mb-1">AI Toolbox</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Select a tool to start generating.</p>
        </div>
        
        {tools.map((tool) => (
          <button
            key={tool.id}
            onClick={() => { setActiveTool(tool.id as ToolType); setResult(''); }}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
              activeTool === tool.id
                ? 'bg-gradient-to-r from-pink-500 to-rose-500 text-white border-transparent shadow-md'
                : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
            }`}
          >
            <div className={`p-2 rounded-lg ${activeTool === tool.id ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
              <tool.icon className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold">{tool.label}</div>
              <div className={`text-xs ${activeTool === tool.id ? 'text-white/80' : 'text-gray-400 dark:text-gray-500'}`}>
                {tool.desc}
              </div>
            </div>
          </button>
        ))}

        <div className="border-t border-gray-200 dark:border-gray-800 my-4" />

        <button
            onClick={() => setActiveTool('saved')}
            className={`w-full text-left p-4 rounded-xl border transition-all duration-200 flex items-center gap-4 ${
              activeTool === 'saved'
                ? 'bg-gray-900 dark:bg-gray-700 text-white border-transparent shadow-md'
                : 'bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 hover:border-gray-200 dark:hover:border-gray-700'
            }`}
        >
            <div className={`p-2 rounded-lg ${activeTool === 'saved' ? 'bg-white/20' : 'bg-gray-100 dark:bg-gray-800'}`}>
              <Bookmark className="w-5 h-5" />
            </div>
            <div>
              <div className="font-semibold">Saved Library</div>
              <div className={`text-xs ${activeTool === 'saved' ? 'text-white/80' : 'text-gray-400 dark:text-gray-500'}`}>
                {savedItems.length} items saved
              </div>
            </div>
        </button>

      </div>

      {/* Main Workspace */}
      <div className="lg:col-span-2 space-y-6 h-full flex flex-col">
        {activeTool === 'saved' ? (
             <div className="flex-1 overflow-y-auto space-y-4">
                 <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Saved Content</h3>
                 {savedItems.length === 0 ? (
                     <div className="text-center py-20 bg-white dark:bg-gray-900 rounded-2xl border border-gray-100 dark:border-gray-800">
                         <Bookmark className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                         <p className="text-gray-500">No saved items yet.</p>
                         <p className="text-sm text-gray-400">Generate content and click save to see it here.</p>
                     </div>
                 ) : (
                     savedItems.map(item => (
                         <div key={item.id} className="bg-white dark:bg-gray-900 rounded-xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 relative group animate-fadeIn">
                             <div className="flex justify-between items-start mb-4">
                                <div className="flex items-center gap-2">
                                    <span className="px-2 py-1 rounded-md bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400 text-xs font-bold uppercase">{item.type}</span>
                                    <span className="text-xs text-gray-400">{new Date(item.timestamp).toLocaleDateString()}</span>
                                </div>
                                <div className="flex gap-2 opacity-100 sm:opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button 
                                        onClick={() => handleCopy(item.content)}
                                        className="p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg text-gray-400 hover:text-gray-600"
                                        title="Copy"
                                    >
                                        <Copy className="w-4 h-4" />
                                    </button>
                                    <button 
                                        onClick={() => handleDeleteSaved(item.id)}
                                        className="p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg text-gray-400 hover:text-red-500"
                                        title="Delete"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                             </div>
                             <pre className="whitespace-pre-wrap font-sans text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                                {item.content}
                             </pre>
                         </div>
                     ))
                 )}
             </div>
        ) : (
            <>
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 transition-colors">
                <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4 flex items-center gap-2">
                    {tools.find(t => t.id === activeTool)?.icon && 
                        React.createElement(tools.find(t => t.id === activeTool)!.icon, { className: "w-5 h-5 text-pink-500" })}
                    {tools.find(t => t.id === activeTool)?.label}
                </h3>

                <div className="space-y-4">
                    <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {activeTool === 'bio' ? 'Your Niche / Industry' : 'Niche / Context'}
                    </label>
                    <input
                        type="text"
                        value={niche}
                        onChange={(e) => setNiche(e.target.value)}
                        placeholder="e.g. Vegan Cooking, Digital Marketing, Travel Vlogging..."
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all placeholder:text-gray-400 dark:placeholder:text-gray-600"
                    />
                    </div>
                    
                    {activeTool !== 'bio' && (
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {activeTool === 'hashtags' ? 'Your Post Caption' : 'Topic / What is the post about?'}
                        </label>
                        <textarea
                        value={topic}
                        onChange={(e) => setTopic(e.target.value)}
                        placeholder={activeTool === 'hashtags' ? "Paste your post caption here..." : "e.g. 5 tips for better sleep, My morning routine, Launching a new product..."}
                        rows={activeTool === 'hashtags' ? 4 : 2}
                        className="w-full px-4 py-2 rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all resize-none placeholder:text-gray-400 dark:placeholder:text-gray-600"
                        />
                    </div>
                    )}

                    <button
                    onClick={handleGenerate}
                    disabled={loading || (!topic && activeTool !== 'bio') || (!niche && activeTool === 'bio')}
                    className="w-full bg-gray-900 dark:bg-white hover:bg-black dark:hover:bg-gray-100 text-white dark:text-gray-900 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                    {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Wand2 className="w-5 h-5" />}
                    {loading ? 'Generating Magic...' : 'Generate Content'}
                    </button>
                </div>
                </div>

                {/* Results Area */}
                {result && (
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 p-6 animate-fadeIn transition-colors flex flex-col flex-1">
                    <div className="flex justify-between items-center mb-4">
                    <h4 className="font-semibold text-gray-800 dark:text-white">Generated Results</h4>
                    <div className="flex gap-2">
                        <button
                            onClick={handleSave}
                            className="text-sm text-gray-500 dark:text-gray-400 hover:text-pink-600 dark:hover:text-pink-400 flex items-center gap-1 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Bookmark className="w-4 h-4" /> Save
                        </button>
                        <button
                            onClick={() => handleCopy(result)}
                            className="text-sm text-gray-500 dark:text-gray-400 hover:text-pink-600 dark:hover:text-pink-400 flex items-center gap-1 transition-colors px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800"
                        >
                            <Copy className="w-4 h-4" /> Copy
                        </button>
                    </div>
                    </div>
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 border border-gray-100 dark:border-gray-700 flex-1 overflow-y-auto max-h-[400px]">
                    <pre className="whitespace-pre-wrap font-sans text-gray-700 dark:text-gray-300 text-sm leading-relaxed">
                        {result}
                    </pre>
                    </div>
                </div>
                )}
            </>
        )}
      </div>
    </div>
  );
};