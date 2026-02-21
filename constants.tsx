import { LayoutDashboard, BookOpen, PenTool, Grid, MessageCircle, Calendar as CalendarIcon } from 'lucide-react';
import { AppView, NavItem, StrategyModule } from './types';

export const NAV_ITEMS: NavItem[] = [
  { id: AppView.DASHBOARD, label: 'Dashboard', icon: LayoutDashboard },
  { id: AppView.CALENDAR, label: 'Calendar', icon: CalendarIcon },
  { id: AppView.PLANNER, label: 'Visual Planner', icon: Grid },
  { id: AppView.STRATEGY, label: 'Strategy Hub', icon: BookOpen },
  { id: AppView.TOOLKIT, label: 'AI Toolkit', icon: PenTool },
  { id: AppView.ASSISTANT, label: 'AI Assistant', icon: MessageCircle },
];

export const STRATEGY_MODULES: StrategyModule[] = [
  {
    id: '1',
    title: 'Optimizing Your Profile (The Bio)',
    category: 'Foundation',
    content: `**Your bio is your business card.** You have less than 3 seconds to convert a visitor into a follower.
    
    1. **Profile Picture**: Clear, high-quality logo (brands) or headshot (creators).
    2. **Name Field**: Use searchable keywords (e.g., "Jane | Vegan Chef" instead of just "Jane Doe").
    3. **Bio Text**: 
       - Who do you help?
       - How do you help them?
       - **Call to Action (CTA)**: "Click below for recipes" 👇
    4. **Link in Bio**: Use a link tree tool to drive traffic to multiple destinations.`
  },
  {
    id: '2',
    title: 'Content Pillars & Consistency',
    category: 'Content',
    content: `**Don't post randomly.** Define 3-5 content pillars (themes) to keep your audience focused.
    
    - **Educational**: Teach them something (Carousel/Reel).
    - **Inspirational**: Motivate them or share values.
    - **Entertaining**: Relatable memes, trends, or humor.
    - **Promotional**: Sell your product/service (20% of the time).
    
    **Consistency > Intensity.** It is better to post 3 times a week consistently than 7 times one week and 0 the next.`
  },
  {
    id: '3',
    title: 'Mastering Reels for Reach',
    category: 'Growth',
    content: `**Reels are the #1 way to reach non-followers.**
    
    - **Hook**: The first 3 seconds are critical. Use visual movement or text hooks ("Stop doing this...").
    - **Audio**: Use trending audio (look for the arrow icon next to the song name).
    - **Value**: Deliver value quickly. Short loops (5-7 seconds) often perform best for reach.
    - **Caption**: Add context, but keep the video visually engaging.`
  },
  {
    id: '4',
    title: 'Hashtags & SEO',
    category: 'Growth',
    content: `**Hashtags are not dead, but they have changed.**
    
    - Treat hashtags as categorization tools for the algorithm.
    - Use 3-5 broad tags (e.g., #marketing) and 10-15 niche tags (e.g., #socialmediatipsforbeginners).
    - **Instagram SEO**: Include keywords in your captions and alt text. Instagram scans your content to understand what it is.`
  },
  {
    id: '5',
    title: 'Community Engagement',
    category: 'Growth',
    content: `**Social Media is SOCIAL.**
    
    - **The $1.80 Strategy**: Leave your 2 cents on 9 top posts for 10 different hashtags in your niche daily.
    - Reply to every comment on your posts within the first hour.
    - Use Stories to engage current followers (Polls, Q&A box, Sliders).`
  }
];