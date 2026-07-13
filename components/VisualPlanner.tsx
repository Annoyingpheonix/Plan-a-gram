import React, { useState, useRef } from 'react';
import { PlannerPost, MediaItem } from '../types';
import { Plus, Clock, X, Trash2, Image as ImageIcon, FileText, Upload, GripHorizontal, Video as VideoIcon, Play, Layers, Calendar, ChevronLeft, ChevronRight, CheckSquare, Square, CalendarClock, ArrowUp } from 'lucide-react';
import {
  DndContext, 
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  rectSortingStrategy,
  horizontalListSortingStrategy,
  useSortable
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useToast } from './Toast';

interface VisualPlannerProps {
  posts: PlannerPost[];
  setPosts: React.Dispatch<React.SetStateAction<PlannerPost[]>>;
  brandName?: string;
  brandImage?: string;
}

// --- Sub-components ---

interface SortablePostItemProps { 
    post: PlannerPost; 
    onClick: () => void;
    onSchedule: () => void;
    isSelectionMode: boolean;
    isSelected: boolean;
    onToggleSelect: (id: string) => void;
}

const SortablePostItem: React.FC<SortablePostItemProps> = ({ 
    post, 
    onClick,
    onSchedule,
    isSelectionMode, 
    isSelected, 
    onToggleSelect 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id: post.id, disabled: isSelectionMode });
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.8 : 1,
  };

  const handleClick = (e: React.MouseEvent) => {
      if (isSelectionMode) {
          e.stopPropagation();
          onToggleSelect(post.id);
      } else {
          onClick();
      }
  };

  return (
    <div 
        ref={setNodeRef} 
        style={style} 
        onClick={handleClick}
        onMouseEnter={() => !isSelectionMode && videoRef.current?.play()}
        onMouseLeave={() => {
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.currentTime = 0;
            }
        }}
        className={`aspect-square relative group bg-gray-100 dark:bg-gray-800 touch-none transition-all ${isSelected ? 'ring-4 ring-pink-500 z-10' : ''}`}
    >
        {post.mediaType === 'video' ? (
            <div className="w-full h-full relative">
                <video 
                    ref={videoRef}
                    src={post.imageUrl} 
                    className="w-full h-full object-cover pointer-events-none" 
                    muted 
                    loop 
                    playsInline
                />
                <div className="absolute top-2 right-2 bg-black/50 p-1.5 rounded-full backdrop-blur-sm z-10">
                    <VideoIcon className="w-3 h-3 text-white" />
                </div>
            </div>
        ) : (
            <div className="w-full h-full relative">
                <img 
                    src={post.imageUrl} 
                    alt="Post" 
                    className="w-full h-full object-cover"
                />
                {post.mediaType === 'carousel' && (
                     <div className="absolute top-2 right-2 bg-black/50 p-1.5 rounded-full backdrop-blur-sm z-10">
                        <Layers className="w-3 h-3 text-white" />
                    </div>
                )}
            </div>
        )}
        
        {/* Selection Indicator Overlay */}
        {isSelectionMode && (
            <div className={`absolute top-2 left-2 z-30 p-1 rounded-full ${isSelected ? 'bg-pink-500 text-white' : 'bg-white/50 text-gray-500 hover:bg-white'}`}>
                {isSelected ? <CheckSquare className="w-5 h-5" /> : <Square className="w-5 h-5" />}
            </div>
        )}

        {/* Hover Overlay (Only if not in selection mode) */}
        {!isSelectionMode && (
            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-200 flex flex-col items-center justify-center gap-3 z-20">
                <div {...attributes} {...listeners} className="cursor-move p-2 bg-white/20 rounded-full hover:bg-white/30 text-white transition-colors">
                    <GripHorizontal className="w-5 h-5" />
                </div>
                
                <div className="flex items-center gap-6">
                    <div 
                        className="cursor-pointer text-white flex flex-col items-center gap-1 hover:scale-105 transition-transform" 
                        onClick={(e) => { e.stopPropagation(); onClick(); }}
                    >
                        <FileText className="w-5 h-5" />
                        <span className="text-[10px] font-bold">Edit</span>
                    </div>
                    <div 
                        className="cursor-pointer text-white flex flex-col items-center gap-1 hover:scale-105 transition-transform" 
                        onClick={(e) => { e.stopPropagation(); onSchedule(); }}
                    >
                        <CalendarClock className="w-5 h-5" />
                        <span className="text-[10px] font-bold">Schedule</span>
                    </div>
                </div>
            </div>
        )}

        {/* Status Indicators */}
        <div className="absolute bottom-1 right-1 left-1 flex flex-col gap-1 pointer-events-none z-20">
            {post.scheduledDate ? (
                <div className="bg-black/60 backdrop-blur-md text-white text-[9px] py-1 px-2 rounded flex items-center gap-1 border border-white/10 w-fit max-w-full">
                    <Clock className="w-3 h-3 text-pink-400 shrink-0" />
                    <span className="truncate">{new Date(post.scheduledDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                </div>
            ) : (
                <div className="bg-white/90 backdrop-blur-md text-gray-700 text-[9px] py-1 px-2 rounded font-medium w-fit border border-gray-200 shadow-sm">
                    Draft
                </div>
            )}
        </div>
    </div>
  );
};

interface SortableSlideProps { 
    id: string; 
    media: MediaItem; 
    isActive: boolean; 
    onClick: () => void; 
    onRemove: () => void; 
}

const SortableSlide: React.FC<SortableSlideProps> = ({ id, media, isActive, onClick, onRemove }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging
  } = useSortable({ id });
  
  const videoRef = useRef<HTMLVideoElement>(null);

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 50 : 'auto',
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
        ref={setNodeRef} 
        style={style} 
        className="relative group flex-shrink-0 touch-none"
        onMouseEnter={() => videoRef.current?.play()}
        onMouseLeave={() => {
            if (videoRef.current) {
                videoRef.current.pause();
                videoRef.current.currentTime = 0;
            }
        }}
    >
        <div 
            onClick={onClick}
            className={`
                w-20 h-20 rounded-xl overflow-hidden cursor-pointer border-2 transition-all relative
                ${isActive ? 'border-pink-500 ring-2 ring-pink-500/20' : 'border-gray-200 dark:border-gray-700 hover:border-pink-300 dark:hover:border-pink-700'}
            `}
            {...attributes} 
            {...listeners}
        >
             {media.type === 'video' ? (
                <video 
                    ref={videoRef}
                    src={media.url} 
                    className="w-full h-full object-cover pointer-events-none" 
                    muted 
                    loop 
                    playsInline
                />
             ) : (
                <img src={media.url} className="w-full h-full object-cover pointer-events-none" alt="slide" />
             )}
             
             {media.type === 'video' && (
                 <div className="absolute top-1 right-1 bg-black/50 p-1 rounded-full">
                     <VideoIcon className="w-3 h-3 text-white" />
                 </div>
             )}
        </div>

        <button 
            onClick={(e) => { e.stopPropagation(); onRemove(); }}
            className="absolute -top-2 -right-2 bg-white dark:bg-gray-800 text-red-500 border border-gray-200 dark:border-gray-700 rounded-full p-1 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-50 dark:hover:bg-red-900/20 z-10"
        >
            <X className="w-3 h-3" />
        </button>
    </div>
  );
};

// --- Bulk Schedule Modal ---
const BulkScheduleModal = ({ 
    count, 
    onClose, 
    onSchedule 
}: { 
    count: number, 
    onClose: () => void, 
    onSchedule: (start: string, interval: number) => void 
}) => {
    const [startDate, setStartDate] = useState('');
    const [interval, setInterval] = useState(1); // 1 day

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-xl w-full max-w-sm overflow-hidden animate-scaleIn">
                <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                    <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                        <CalendarClock className="w-5 h-5 text-pink-500" />
                        Bulk Schedule
                    </h3>
                    <button onClick={onClose} className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full">
                        <X className="w-5 h-5 text-gray-500" />
                    </button>
                </div>
                <div className="p-6 space-y-4">
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                        Scheduling <strong>{count}</strong> posts. Select a start date and how often you want to post.
                    </p>
                    
                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Start Date & Time</label>
                        <input 
                            type="datetime-local" 
                            value={startDate}
                            onChange={(e) => setStartDate(e.target.value)}
                            className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-sm text-gray-900 dark:text-white"
                        />
                    </div>

                    <div>
                        <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Interval (Days)</label>
                        <select 
                            value={interval}
                            onChange={(e) => setInterval(Number(e.target.value))}
                            className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 outline-none text-sm text-gray-900 dark:text-white"
                        >
                            <option value={0.5}>Twice a day (Every 12 hours)</option>
                            <option value={1}>Daily (Every 24 hours)</option>
                            <option value={2}>Every 2 days</option>
                            <option value={3}>Every 3 days</option>
                            <option value={7}>Weekly</option>
                        </select>
                    </div>

                    <button 
                        onClick={() => startDate && onSchedule(startDate, interval)}
                        disabled={!startDate}
                        className="w-full py-3 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-xl font-bold hover:shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        Schedule {count} Posts
                    </button>
                </div>
            </div>
        </div>
    );
}


// --- Main Component ---

export const VisualPlanner: React.FC<VisualPlannerProps> = ({ posts, setPosts, brandName, brandImage }) => {
  const [selectedPost, setSelectedPost] = useState<PlannerPost | null>(null);
  const [scheduleDate, setScheduleDate] = useState('');
  const [caption, setCaption] = useState('');
  const [carouselMedia, setCarouselMedia] = useState<MediaItem[]>([]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const { showToast } = useToast();
  
  // Selection Mode State
  const [isSelectionMode, setIsSelectionMode] = useState(false);
  const [selectedPostIds, setSelectedPostIds] = useState<Set<string>>(new Set());
  const [showBulkSchedule, setShowBulkSchedule] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const carouselInputRef = useRef<HTMLInputElement>(null);

  // Main Grid Sensors
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Carousel Sensors (tuned for click vs drag)
  const carouselSensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // --- Handlers ---

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      setPosts((items) => {
        const oldIndex = items.findIndex((i) => i.id === active.id);
        const newIndex = items.findIndex((i) => i.id === over.id);
        return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  const handleSlideDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
        setCarouselMedia((items) => {
            const oldIndex = items.findIndex((item) => item.url === active.id);
            const newIndex = items.findIndex((item) => item.url === over.id);
            if (activeSlideIndex === oldIndex) setActiveSlideIndex(newIndex);
            return arrayMove(items, oldIndex, newIndex);
        });
    }
  };

  const handleToggleSelect = (id: string) => {
      const newSelected = new Set(selectedPostIds);
      if (newSelected.has(id)) {
          newSelected.delete(id);
      } else {
          newSelected.add(id);
      }
      setSelectedPostIds(newSelected);
  };

  const handleBulkSchedule = (startDate: string, intervalDays: number) => {
      const start = new Date(startDate);
      const selectedIdsArray = Array.from(selectedPostIds);
      
      // Sort selected IDs by their current order in the posts array
      selectedIdsArray.sort((a, b) => {
          return posts.findIndex(p => p.id === a) - posts.findIndex(p => p.id === b);
      });

      const updatedPosts = posts.map(post => {
          const index = selectedIdsArray.indexOf(post.id);
          if (index !== -1) {
              const newDate = new Date(start.getTime() + index * intervalDays * 24 * 60 * 60 * 1000);
              // Handle timezone offset for display consistency if needed, but simplified here:
              const isoString = new Date(newDate.getTime() - (newDate.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
              return { ...post, scheduledDate: isoString };
          }
          return post;
      });

      setPosts(updatedPosts);
      setShowBulkSchedule(false);
      setIsSelectionMode(false);
      setSelectedPostIds(new Set());
      showToast(`Successfully scheduled ${selectedIdsArray.length} posts!`, 'success');
  };

  const handleBulkDelete = () => {
      if (confirm(`Are you sure you want to delete ${selectedPostIds.size} posts?`)) {
          setPosts(posts.filter(p => !selectedPostIds.has(p.id)));
          setSelectedPostIds(new Set());
          setIsSelectionMode(false);
          showToast('Posts deleted successfully.', 'info');
      }
  };

  const handleOpenEditor = (post: PlannerPost) => {
    setSelectedPost(post);
    setScheduleDate(post.scheduledDate || '');
    setCaption(post.caption || '');
    setActiveSlideIndex(0);
    if (post.mediaType === 'carousel' && post.carouselMedia) {
        setCarouselMedia(post.carouselMedia);
    } else {
        setCarouselMedia([{ url: post.imageUrl, type: post.mediaType as 'image' | 'video' }]);
    }
  };

  const handleCloseModal = () => {
    setSelectedPost(null);
    setScheduleDate('');
    setCaption('');
    setCarouselMedia([]);
    setActiveSlideIndex(0);
  };

  const handleSavePost = () => {
    if (selectedPost) {
      const isCarousel = carouselMedia.length > 1;
      const primaryMedia = carouselMedia[0];
      
      setPosts(posts.map(p => 
        p.id === selectedPost.id ? { 
            ...p, 
            scheduledDate: scheduleDate, 
            caption: caption, 
            mediaType: isCarousel ? 'carousel' : (primaryMedia.type),
            imageUrl: primaryMedia.url,
            carouselMedia: isCarousel ? carouselMedia : undefined
        } : p
      ));
      
      if (scheduleDate) {
          showToast('Post scheduled successfully!', 'success');
      } else {
          showToast('Post draft updated.', 'info');
      }
      handleCloseModal();
    }
  };

  const handleDeletePost = () => {
      if (selectedPost) {
          setPosts(posts.filter(p => p.id !== selectedPost.id));
          handleCloseModal();
          showToast('Post deleted.', 'info');
      }
  }

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (files && files.length > 0) {
      const newPosts: PlannerPost[] = [];
      Array.from(files).forEach((file: File, index) => {
          const imageUrl = URL.createObjectURL(file);
          const isVideo = file.type.startsWith('video/');
          newPosts.push({
            id: (Date.now() + index).toString(),
            imageUrl: imageUrl,
            mediaType: isVideo ? 'video' : 'image',
            brandId: 'temp', // This will be overwritten by setPosts in App.tsx
            caption: '',
          });
      });
      setPosts([...newPosts, ...posts]);
      showToast(`${files.length} items uploaded to planner.`, 'success');
    }
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  const handleAddCarouselSlide = (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (files && files.length > 0) {
          const newMediaItems: MediaItem[] = [];
          Array.from(files).forEach((file: File) => {
             const url = URL.createObjectURL(file);
             const type = file.type.startsWith('video/') ? 'video' : 'image';
             newMediaItems.push({ url, type });
          });
          setCarouselMedia([...carouselMedia, ...newMediaItems]);
      }
      if (carouselInputRef.current) {
          carouselInputRef.current.value = '';
      }
  };

  const handleRemoveSlide = (index: number) => {
      if (carouselMedia.length > 1) {
          const newMedia = carouselMedia.filter((_, i) => i !== index);
          setCarouselMedia(newMedia);
          if (activeSlideIndex >= newMedia.length) {
              setActiveSlideIndex(newMedia.length - 1);
          }
      }
  };

  const isRescheduling = selectedPost?.scheduledDate && scheduleDate;

  return (
    <div className="h-full flex flex-col items-center relative animate-fadeIn">
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*,video/*" 
        multiple
        className="hidden" 
      />

      {/* Bulk Schedule Modal */}
      {showBulkSchedule && (
          <BulkScheduleModal 
            count={selectedPostIds.size} 
            onClose={() => setShowBulkSchedule(false)} 
            onSchedule={handleBulkSchedule} 
          />
      )}

      {/* Edit Modal (Existing code) */}
      {selectedPost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-5xl overflow-hidden flex flex-col h-[90vh] md:h-[800px] max-h-screen animate-scaleIn">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-white dark:bg-gray-900 z-10 shrink-0">
              <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2 text-lg">
                <FileText className="w-5 h-5 text-pink-500" />
                Post Details
              </h3>
              <div className="flex items-center gap-2">
                 <button 
                    onClick={handleDeletePost}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Delete Post"
                >
                    <Trash2 className="w-5 h-5" />
                </button>
                <div className="h-6 w-px bg-gray-200 dark:bg-gray-700 mx-2" />
                <button onClick={handleCloseModal} className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
                    <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
                
                {/* LEFT: Media Section */}
                <div className="w-full md:flex-1 bg-gray-50 dark:bg-black/50 p-4 md:p-6 flex flex-col gap-4 md:gap-6 overflow-y-auto">
                    {/* Main Preview Area */}
                    <div className="aspect-square md:aspect-auto md:flex-1 min-h-[250px] md:min-h-[300px] flex items-center justify-center bg-gray-200 dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-300 dark:border-gray-700 relative shadow-inner">
                        {carouselMedia[activeSlideIndex] ? (
                            carouselMedia[activeSlideIndex].type === 'video' ? (
                                <video 
                                    src={carouselMedia[activeSlideIndex].url} 
                                    className="w-full h-full object-contain" 
                                    controls
                                />
                            ) : (
                                <img 
                                    src={carouselMedia[activeSlideIndex].url} 
                                    alt="Preview" 
                                    className="w-full h-full object-contain" 
                                />
                            )
                        ) : (
                            <div className="text-gray-400">No media selected</div>
                        )}
                        
                        {/* Carousel Indicators for Main Preview */}
                        {carouselMedia.length > 1 && (
                            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 px-3 py-1.5 bg-black/50 backdrop-blur-md rounded-full">
                                {carouselMedia.map((_, idx) => (
                                    <div 
                                        key={idx} 
                                        className={`w-1.5 h-1.5 rounded-full transition-all ${idx === activeSlideIndex ? 'bg-white w-2.5' : 'bg-white/50'}`} 
                                    />
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Draggable Slide Strip */}
                    <div className="flex flex-col gap-2">
                        <div className="flex justify-between items-center">
                             <label className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                                Slides ({carouselMedia.length})
                             </label>
                             <button 
                                onClick={() => carouselInputRef.current?.click()}
                                className="text-xs flex items-center gap-1 text-pink-600 dark:text-pink-400 font-medium hover:text-pink-700"
                             >
                                <Plus className="w-3 h-3" /> Add Photo/Video
                             </button>
                        </div>
                        
                        <div className="flex items-center gap-2 overflow-x-auto pb-3 custom-scrollbar min-h-[100px]">
                            <DndContext 
                                sensors={carouselSensors} 
                                collisionDetection={closestCenter} 
                                onDragEnd={handleSlideDragEnd}
                            >
                                <SortableContext 
                                    items={carouselMedia.map(m => m.url)} 
                                    strategy={horizontalListSortingStrategy}
                                >
                                    {carouselMedia.map((media, idx) => (
                                        <SortableSlide 
                                            key={media.url} 
                                            id={media.url}
                                            media={media} 
                                            isActive={idx === activeSlideIndex}
                                            onClick={() => setActiveSlideIndex(idx)}
                                            onRemove={() => handleRemoveSlide(idx)}
                                        />
                                    ))}
                                </SortableContext>
                            </DndContext>
                            
                            <button 
                                onClick={() => carouselInputRef.current?.click()}
                                className="flex-shrink-0 w-20 h-20 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 flex flex-col items-center justify-center gap-1 hover:bg-white dark:hover:bg-gray-800 hover:border-pink-500 dark:hover:border-pink-500 transition-all text-gray-400 hover:text-pink-500 group"
                            >
                                <Plus className="w-6 h-6 group-hover:scale-110 transition-transform" />
                            </button>
                            <input 
                                type="file" 
                                ref={carouselInputRef} 
                                onChange={handleAddCarouselSlide} 
                                accept="image/*,video/*" 
                                multiple
                                className="hidden" 
                            />
                        </div>
                    </div>
                </div>

                {/* RIGHT: Form Section */}
                <div className="w-full md:w-[400px] bg-white dark:bg-gray-900 border-l border-gray-100 dark:border-gray-800 flex flex-col">
                    <div className="flex-1 overflow-y-auto p-6 space-y-6">
                        
                        {/* Caption Input */}
                        <div className="space-y-2">
                            <label className="text-sm font-bold text-gray-700 dark:text-gray-200 flex items-center justify-between">
                                <span className="flex items-center gap-2"><FileText className="w-4 h-4 text-gray-400" /> Caption</span>
                                <span className={`text-xs font-normal ${caption.length > 2200 ? 'text-red-500' : 'text-gray-400'}`}>{caption.length}/2200</span>
                            </label>
                            <textarea
                                value={caption}
                                onChange={(e) => setCaption(e.target.value)}
                                placeholder="Write a catchy caption..."
                                className="w-full p-4 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl focus:ring-2 focus:ring-pink-500 focus:bg-white dark:focus:bg-gray-800 text-gray-900 dark:text-white transition-all outline-none text-sm leading-relaxed min-h-[200px] resize-none"
                            />
                        </div>

                        {/* Scheduling */}
                        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-800 space-y-3">
                            <div className="flex justify-between items-center">
                                <label className="text-sm font-bold text-gray-700 dark:text-gray-200 flex items-center gap-2">
                                    <Calendar className="w-4 h-4 text-gray-400" /> Scheduling
                                </label>
                                {scheduleDate && (
                                    <button 
                                        onClick={() => setScheduleDate('')}
                                        className="text-xs text-red-500 hover:text-red-600 font-medium hover:underline"
                                    >
                                        Clear Date
                                    </button>
                                )}
                            </div>
                            <input 
                                type="datetime-local" 
                                value={scheduleDate}
                                onChange={(e) => setScheduleDate(e.target.value)}
                                className="w-full p-3 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-pink-500 outline-none text-sm text-gray-800 dark:text-white"
                            />
                            {scheduleDate && (
                                <div className="flex items-center gap-2 text-xs text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 p-2 rounded-lg">
                                    <Clock className="w-3 h-3" />
                                    Will be posted on {new Date(scheduleDate).toLocaleDateString()} at {new Date(scheduleDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer Buttons */}
                    <div className="p-6 border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-900 flex gap-3 z-10">
                        <button 
                            onClick={handleCloseModal}
                            className="flex-1 px-4 py-3 rounded-xl font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-gray-700"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={handleSavePost}
                            className="flex-1 px-4 py-3 bg-gradient-to-r from-gray-900 to-black dark:from-white dark:to-gray-200 hover:from-gray-800 hover:to-gray-900 text-white dark:text-gray-900 rounded-xl font-bold transition-all shadow-lg shadow-gray-200 dark:shadow-none hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2"
                        >
                            {scheduleDate ? <Clock className="w-4 h-4" /> : <Upload className="w-4 h-4" />}
                            {isRescheduling ? 'Update Schedule' : (scheduleDate ? 'Schedule Post' : 'Save Draft')}
                        </button>
                    </div>
                </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Preview Container */}
      <div className="max-w-md w-full bg-white dark:bg-gray-900 rounded-3xl shadow-xl border border-gray-200 dark:border-gray-800 overflow-hidden flex flex-col h-[80vh] transition-colors relative">
        
        {/* Bulk Action Bar - Shows up when items are selected */}
        <div className={`
            absolute bottom-4 left-4 right-4 z-40 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-2xl shadow-2xl p-3 flex justify-between items-center transition-all duration-300 transform
            ${selectedPostIds.size > 0 ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'}
        `}>
            <div className="flex items-center gap-2 sm:gap-3 px-1 sm:px-2">
                <div className="bg-pink-500 text-white w-6 h-6 rounded-full flex items-center justify-center text-[10px] sm:text-xs font-bold shrink-0">
                    {selectedPostIds.size}
                </div>
                <div className="flex flex-col">
                    <span className="text-xs sm:text-sm font-bold leading-none">Selected</span>
                    <button 
                        onClick={() => setSelectedPostIds(new Set())}
                        className="text-[10px] text-gray-400 hover:text-white underline text-left mt-0.5"
                    >
                        Clear
                    </button>
                </div>
            </div>
            <div className="flex items-center gap-1.5 sm:gap-2">
                <button 
                    onClick={handleBulkDelete}
                    className="p-2 hover:bg-white/10 rounded-lg transition-colors text-red-100/80 hover:text-white"
                    title="Delete"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
                <button 
                    onClick={() => setShowBulkSchedule(true)}
                    className="px-3 sm:px-4 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-xl text-xs sm:text-sm font-bold transition-colors shadow-lg shadow-pink-500/20"
                >
                    Schedule
                </button>
            </div>
        </div>

        <div className="bg-white dark:bg-gray-900 p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center sticky top-0 z-10">
          <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gray-100 dark:bg-gray-800 rounded-lg overflow-hidden">
                  <img src={brandImage || "https://picsum.photos/200/200"} className="w-full h-full object-cover" alt="" />
              </div>
              <div className="font-bold text-sm text-gray-900 dark:text-white truncate max-w-[150px]">{brandName || "your_brand"}</div>
          </div>
          <button 
            onClick={() => {
                setIsSelectionMode(!isSelectionMode);
                setSelectedPostIds(new Set());
            }}
            className={`
                px-3 py-1.5 rounded-lg text-xs font-bold transition-all border
                ${isSelectionMode 
                    ? 'bg-pink-50 dark:bg-pink-900/20 text-pink-600 border-pink-200 dark:border-pink-800' 
                    : 'bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400 border-transparent hover:bg-gray-100'
                }
            `}
          >
              {isSelectionMode ? 'Cancel Selection' : 'Select Multiple'}
          </button>
        </div>

        <div className="p-4 flex items-center gap-6 border-b border-gray-50 dark:border-gray-800">
           <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 p-[2px]">
               <div className="w-full h-full rounded-full bg-white dark:bg-gray-900 p-[2px]">
                    <img src={brandImage || "https://picsum.photos/200/200"} alt="Profile" className="w-full h-full rounded-full object-cover"/>
               </div>
           </div>
           <div className="flex-1 flex justify-around text-center text-gray-900 dark:text-white">
                <div>
                    <div className="font-bold text-gray-900 dark:text-white">{124 + posts.length}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Posts</div>
                </div>
                <div>
                    <div className="font-bold text-gray-900 dark:text-white">5.4k</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Followers</div>
                </div>
                <div>
                    <div className="font-bold text-gray-900 dark:text-white">890</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">Following</div>
                </div>
           </div>
        </div>
        
        <div className="px-4 pb-4 border-b border-gray-100 dark:border-gray-800">
            <div className="font-bold text-sm text-gray-900 dark:text-white">Marketing Expert 🚀</div>
            <div className="text-sm text-gray-700 dark:text-gray-300">Helping you grow on Instagram.<br/>Daily tips & tricks.<br/>👇 Get the free guide</div>
            <div className="text-sm text-blue-900 dark:text-blue-400 font-medium mt-1">linktr.ee/yourbrand</div>
        </div>

        <div className="flex-1 overflow-y-auto">
            <DndContext 
                sensors={sensors} 
                collisionDetection={closestCenter} 
                onDragEnd={handleDragEnd}
            >
                <div className="grid grid-cols-3 gap-0.5 bg-white dark:bg-black pb-20">
                    <SortableContext items={posts.map(p => p.id)} strategy={rectSortingStrategy}>
                        {posts.map((post) => (
                            <SortablePostItem 
                                key={post.id} 
                                post={post} 
                                onClick={() => handleOpenEditor(post)} 
                                onSchedule={() => handleOpenEditor(post)}
                                isSelectionMode={isSelectionMode}
                                isSelected={selectedPostIds.has(post.id)}
                                onToggleSelect={handleToggleSelect}
                            />
                        ))}
                    </SortableContext>
                    
                    {/* Empty Slots */}
                    {!isSelectionMode && [...Array(Math.max(3, 9 - posts.length))].map((_, i) => (
                        <div 
                            key={`empty-${i}`} 
                            onClick={handleUploadClick}
                            className="aspect-square bg-gray-50 dark:bg-gray-900 flex flex-col gap-2 items-center justify-center border border-gray-100 dark:border-gray-800 border-dashed cursor-pointer hover:bg-pink-50 dark:hover:bg-pink-900/20 hover:border-pink-200 dark:hover:border-pink-800 transition-all group"
                        >
                            <div className="w-8 h-8 rounded-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 flex items-center justify-center group-hover:scale-110 transition-transform">
                                <Plus className="w-4 h-4 text-gray-400 dark:text-gray-500 group-hover:text-pink-500" />
                            </div>
                            <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium group-hover:text-pink-400">Add Photo/Video</span>
                        </div>
                    ))}
                    
                    {/* Hero Empty State (if no posts) */}
                    {posts.length === 0 && (
                        <div className="col-span-3 py-10 flex flex-col items-center text-center px-4">
                            <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mb-4">
                                <ImageIcon className="w-8 h-8 text-gray-400" />
                            </div>
                            <h3 className="text-gray-900 dark:text-white font-bold mb-1">Your grid is empty</h3>
                            <p className="text-gray-500 text-sm mb-4">Start by uploading photos or videos to plan your feed.</p>
                            <button 
                                onClick={handleUploadClick}
                                className="px-6 py-2 bg-pink-500 hover:bg-pink-600 text-white rounded-full font-bold text-sm transition-colors shadow-lg shadow-pink-500/20 flex items-center gap-2"
                            >
                                <Upload className="w-4 h-4" /> Upload Photos/Videos
                            </button>
                        </div>
                    )}
                </div>
            </DndContext>
        </div>
      </div>
      <p className="mt-4 text-gray-500 dark:text-gray-400 text-sm flex items-center gap-2">
        <GripHorizontal className="w-4 h-4" /> 
        {isSelectionMode ? 'Tap to select posts' : 'Drag to reorder • Tap to edit'}
      </p>
    </div>
  );
};