import { BrandProfile, PlannerPost, UserProfile, PostMetric, AudienceData } from '../types';

// --- MOCK DATA ---

export const DEFAULT_TOP_POSTS: PostMetric[] = [
  {
    id: '1',
    imageUrl: 'https://picsum.photos/400/400?random=101',
    caption: '5 tips for better workflow 🚀 #productivity',
    likes: 1240,
    comments: 85,
    saves: 420,
    reach: 15400,
    date: '2 days ago'
  },
  {
    id: '2',
    imageUrl: 'https://picsum.photos/400/400?random=102',
    caption: 'Behind the scenes at our studio 📸',
    likes: 890,
    comments: 42,
    saves: 150,
    reach: 8900,
    date: '4 days ago'
  },
  {
    id: '3',
    imageUrl: 'https://picsum.photos/400/400?random=103',
    caption: 'Why you need a content strategy ASAP.',
    likes: 2100,
    comments: 156,
    saves: 890,
    reach: 28000,
    date: '1 week ago'
  },
];

export const MOCK_BRANDS: BrandProfile[] = [
  { 
    id: 'brand_1', 
    name: 'Sarah Creative', 
    username: 'creative_vibes_24', 
    logoUrl: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    niche: 'Personal Brand',
    metrics: {
        followers: 12450,
        reach: 45200,
        engagement: 5.8,
        impressions: 102000
    },
    topPosts: DEFAULT_TOP_POSTS
  },
  { 
    id: 'brand_2', 
    name: 'Eco Coffee Co.', 
    username: 'ecocoffeeco', 
    logoUrl: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    niche: 'Food & Bev',
    metrics: {
        followers: 8200,
        reach: 22100,
        engagement: 4.2,
        impressions: 54000
    },
    topPosts: DEFAULT_TOP_POSTS
  }
];

export const MOCK_POSTS_DEFAULT: PlannerPost[] = [
  { id: '1', brandId: 'brand_1', imageUrl: 'https://picsum.photos/400/400?random=1', mediaType: 'image' },
  { id: '2', brandId: 'brand_1', imageUrl: 'https://picsum.photos/400/400?random=2', mediaType: 'image' },
  { 
    id: '3', 
    brandId: 'brand_1',
    imageUrl: 'https://picsum.photos/400/400?random=3', 
    mediaType: 'carousel',
    carouselMedia: [
        { url: 'https://picsum.photos/400/400?random=3', type: 'image' },
        { url: 'https://picsum.photos/400/400?random=30', type: 'image' },
        { url: 'https://picsum.photos/400/400?random=31', type: 'image' }
    ]
  },
  { id: '4', brandId: 'brand_1', imageUrl: 'https://picsum.photos/400/400?random=4', mediaType: 'image' },
  { id: '5', brandId: 'brand_2', imageUrl: 'https://picsum.photos/400/400?random=5', mediaType: 'image' },
  { id: '6', brandId: 'brand_2', imageUrl: 'https://picsum.photos/400/400?random=6', mediaType: 'image' },
];

export const MOCK_USER_DEFAULT: UserProfile = {
    username: 'creative_vibes_24',
    fullName: 'Sarah Creative',
    profilePic: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80',
    followers: '12.8k',
    following: '420',
    posts: 156,
    bio: 'Helping you grow on Instagram.\nDaily tips & tricks.\n👇 Get the free guide',
    website: 'linktr.ee/creativevibes',
    brands: MOCK_BRANDS
};

const AUDIENCE_DATA: AudienceData = {
  gender: [
    { name: 'Female', value: 65, color: '#ec4899' },
    { name: 'Male', value: 30, color: '#3b82f6' },
    { name: 'Other', value: 5, color: '#a855f7' },
  ],
  age: [
    { name: '13-17', value: 5 },
    { name: '18-24', value: 35 },
    { name: '25-34', value: 45 },
    { name: '35-44', value: 10 },
    { name: '45+', value: 5 },
  ],
  locations: [
    { name: 'New York, USA', value: 24 },
    { name: 'London, UK', value: 18 },
    { name: 'Los Angeles, USA', value: 12 },
    { name: 'Toronto, CA', value: 8 },
  ]
};

// --- SIMULATED API CALLS ---

const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const api = {
  auth: {
    login: async (): Promise<UserProfile> => {
      await delay(1500); // Simulate OAuth handshake
      return MOCK_USER_DEFAULT;
    }
  },
  insights: {
    getGrowth: async (brandId: string, range: string) => {
        await delay(800);
        const base = brandId.charCodeAt(0);
        return [
            ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, i) => ({
                name: day,
                followers: 12000 + (i * 100) + (base * 5),
                reach: 15000 + (Math.random() * 5000) + (base * 10),
                engagement: 4 + Math.random() * 4
            }))
        ];
    },
    getAudience: async (brandId: string): Promise<AudienceData> => {
        await delay(1000);
        return AUDIENCE_DATA;
    },
    getTopPosts: async (brandId: string): Promise<PostMetric[]> => {
        await delay(1200);
        return DEFAULT_TOP_POSTS;
    }
  }
};