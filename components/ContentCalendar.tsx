import React, { useState } from 'react';
import { PlannerPost } from '../types';
import { 
  ChevronLeft, ChevronRight, Clock, X, Trash2, Plus, 
  Calendar as CalendarIcon, MoreHorizontal, Image as ImageIcon, 
  FileText, Layout, GripVertical, PanelRightOpen, PanelRightClose,
  Video as VideoIcon, Layers
} from 'lucide-react';
import { 
  DndContext, 
  DragEndEvent, 
  DragOverlay, 
  DragStartEvent,
  useDraggable, 
  useDroppable,
  useSensor,
  useSensors,
  PointerSensor
} from '@dnd-kit/core';
import { CSS } from '@dnd-kit/utilities';

interface ContentCalendarProps {
  posts: PlannerPost[];
  setPosts: React.Dispatch<React.SetStateAction<PlannerPost[]>>;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

// --- DnD Components ---

interface DraggableDraftProps {
    post: PlannerPost;
}

const DraggableDraft: React.FC<DraggableDraftProps> = ({ post }) => {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: post.id,
    data: { post, type: 'draft' }
  });

  const style = transform ? {
    transform: CSS.Translate.toString(transform),
  } : undefined;

  return (
    <div 
        ref={setNodeRef} 
        style={style} 
        {...listeners} 
        {...attributes}
        className={`
            relative aspect-square rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 cursor-grab active:cursor-grabbing group touch-none
            ${isDragging ? 'opacity-30' : 'opacity-100 hover:border-pink-500 dark:hover:border-pink-500 transition-colors'}
        `}
    >
        {post.mediaType === 'video' ? (
             <div className="w-full h-full relative">
                <video 
                    src={post.imageUrl} 
                    className="w-full h-full object-cover pointer-events-none" 
                    muted 
                />
                <div className="absolute top-1 right-1 bg-black/50 p-1 rounded-full">
                    <VideoIcon className="w-2 h-2 text-white" />
                </div>
             </div>
        ) : (
            <div className="w-full h-full relative">
                 <img src={post.imageUrl} alt="Draft" className="w-full h-full object-cover pointer-events-none" />
                 {post.mediaType === 'carousel' && (
                    <div className="absolute top-1 right-1 bg-black/50 p-1 rounded-full">
                        <Layers className="w-2 h-2 text-white" />
                    </div>
                )}
            </div>
        )}
        
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
        {post.caption && (
            <div className="absolute bottom-0 left-0 right-0 p-1.5 bg-gradient-to-t from-black/80 to-transparent">
                <p className="text-[10px] text-white truncate font-medium">{post.caption}</p>
            </div>
        )}
        <div className="absolute top-1 right-1 opacity-0 group-hover:opacity-100 transition-opacity bg-black/50 rounded-full p-1 text-white">
            <GripVertical className="w-3 h-3" />
        </div>
    </div>
  );
};

interface DraggableEventProps {
    post: PlannerPost;
    onClick: (e: React.MouseEvent) => void;
    children: React.ReactNode;
}

const DraggableEvent: React.FC<DraggableEventProps> = ({ post, onClick, children }) => {
    const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
      id: post.id,
      data: { post, type: 'event' }
    });
  
    const style = transform ? {
      transform: CSS.Translate.toString(transform),
    } : undefined;
  
    return (
      <div 
          ref={setNodeRef} 
          style={style} 
          {...listeners} 
          {...attributes}
          onClick={onClick}
          className={`touch-none ${isDragging ? 'opacity-30' : ''}`}
      >
          {children}
      </div>
    );
};

interface DroppableDayCellProps {
    date: Date;
    children: React.ReactNode;
    onClick: () => void;
    isCurrentMonth: boolean;
    isToday: boolean;
}

const DroppableDayCell: React.FC<DroppableDayCellProps> = ({ date, children, onClick, isCurrentMonth, isToday }) => {
    const { setNodeRef, isOver } = useDroppable({
        id: date.toISOString(),
        data: { date }
    });
    
    return (
        <div 
            ref={setNodeRef}
            onClick={onClick}
            className={`
                relative flex flex-col gap-1 p-1 sm:p-2 min-h-[80px] sm:min-h-[100px] transition-colors group
                ${isCurrentMonth ? 'bg-white dark:bg-gray-900' : 'bg-gray-50/50 dark:bg-gray-900/50 text-gray-400'}
                ${isOver ? 'bg-pink-50 dark:bg-pink-900/20 ring-inset ring-2 ring-pink-500 z-10' : 'hover:bg-gray-50 dark:hover:bg-gray-800'}
                cursor-pointer border-r border-b border-gray-100 dark:border-gray-800
            `}
        >
            {/* Date Number */}
            <div className="flex justify-between items-start">
                <span className={`
                    text-xs sm:text-sm font-medium w-6 h-6 sm:w-7 sm:h-7 flex items-center justify-center rounded-full transition-colors
                    ${isToday ? 'bg-pink-500 text-white shadow-md shadow-pink-500/30' : 'text-gray-700 dark:text-gray-300'}
                `}>
                    {date.getDate()}
                </span>
                <button className="hidden sm:block opacity-0 group-hover:opacity-100 p-1 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full text-gray-400 transition-all">
                    <Plus className="w-3 h-3" />
                </button>
            </div>
            {children}
        </div>
    )
}

// --- Main Component ---

export const ContentCalendar: React.FC<ContentCalendarProps> = ({ posts, setPosts }) => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showDrafts, setShowDrafts] = useState(true);
  
  // DnD State
  const [activeDragItem, setActiveDragItem] = useState<PlannerPost | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  );

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'create' | 'edit'>('create');
  const [selectedPostId, setSelectedPostId] = useState<string | null>(null);
  
  // Form State
  const [formDate, setFormDate] = useState('');
  const [formCaption, setFormCaption] = useState('');
  const [formImage, setFormImage] = useState('');

  // --- Calendar Logic ---

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    
    // Previous month padding
    const days = [];
    const prevMonthDays = new Date(year, month, 0).getDate();
    for (let i = firstDayOfMonth - 1; i >= 0; i--) {
      days.push({ 
          date: new Date(year, month - 1, prevMonthDays - i),
          isCurrentMonth: false 
      });
    }
    
    // Current month days
    for (let i = 1; i <= daysInMonth; i++) {
      days.push({ 
          date: new Date(year, month, i),
          isCurrentMonth: true 
      });
    }
    
    // Next month padding
    const remainingSlots = 42 - days.length; 
    for (let i = 1; i <= remainingSlots; i++) {
      days.push({ 
          date: new Date(year, month + 1, i),
          isCurrentMonth: false 
      });
    }
    return days;
  };

  const changeMonth = (offset: number) => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + offset, 1));
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getPostsForDate = (date: Date) => {
    return posts.filter(post => {
      if (!post.scheduledDate) return false;
      const postDate = new Date(post.scheduledDate);
      return (
        postDate.getDate() === date.getDate() &&
        postDate.getMonth() === date.getMonth() &&
        postDate.getFullYear() === date.getFullYear()
      );
    });
  };

  const drafts = posts.filter(p => !p.scheduledDate);

  // --- Actions ---

  const handleDayClick = (date: Date) => {
    setModalMode('create');
    setSelectedPostId(null);
    const d = new Date(date);
    d.setHours(9, 0, 0, 0);
    const isoString = new Date(d.getTime() - (d.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);
    setFormDate(isoString);
    setFormCaption('');
    setFormImage(`https://picsum.photos/400/400?random=${Date.now()}`); 
    setIsModalOpen(true);
  };

  const handlePostClick = (e: React.MouseEvent, post: PlannerPost) => {
    e.stopPropagation();
    setModalMode('edit');
    setSelectedPostId(post.id);
    setFormDate(post.scheduledDate || '');
    setFormCaption(post.caption || '');
    setFormImage(post.imageUrl);
    setIsModalOpen(true);
  };

  const handleSave = () => {
    if (modalMode === 'create') {
        const newPost: PlannerPost = {
            id: Date.now().toString(),
            brandId: 'temp', // This will be overwritten by parent component
            imageUrl: formImage,
            mediaType: 'image', // Default to image for quick calendar creation
            caption: formCaption,
            scheduledDate: formDate
        };
        setPosts([...posts, newPost]);
    } else if (modalMode === 'edit' && selectedPostId) {
        setPosts(posts.map(p => p.id === selectedPostId ? {
            ...p,
            scheduledDate: formDate,
            caption: formCaption,
            imageUrl: formImage
        } : p));
    }
    setIsModalOpen(false);
  };

  const handleDelete = () => {
    if (selectedPostId) {
        setPosts(posts.filter(p => p.id !== selectedPostId));
        setIsModalOpen(false);
    }
  };

  const handleUnschedule = () => {
    if (selectedPostId) {
        setPosts(posts.map(p => p.id === selectedPostId ? {
            ...p,
            scheduledDate: undefined
        } : p));
        setIsModalOpen(false);
    }
  };

  // --- Drag Handlers ---

  const handleDragStart = (event: DragStartEvent) => {
      setActiveDragItem(event.active.data.current?.post);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDragItem(null);

    if (over && active) {
        const dateStr = over.id as string;
        const postId = active.id;
        
        const newDate = new Date(dateStr);
        newDate.setHours(9, 0, 0, 0);
        
        const isoDate = new Date(newDate.getTime() - (newDate.getTimezoneOffset() * 60000)).toISOString().slice(0, 16);

        setPosts(posts.map(p => p.id === postId ? {
            ...p,
            scheduledDate: isoDate
        } : p));
    }
  };

  const calendarDays = getDaysInMonth(currentDate);
  const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  return (
    <DndContext sensors={sensors} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
        <div className="h-full flex flex-col lg:flex-row gap-6 animate-fadeIn relative">
        
        {/* Main Calendar Area */}
        <div className="flex-1 flex flex-col space-y-4 h-full min-w-0">
            {/* Toolbar */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-gray-900 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 shrink-0">
                <div className="flex items-center gap-4">
                    <h2 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white tracking-tight">
                        {monthName}
                    </h2>
                    <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                        <button onClick={() => changeMonth(-1)} className="p-1 hover:bg-white dark:hover:bg-gray-700 rounded-md shadow-sm transition-all text-gray-600 dark:text-gray-300">
                            <ChevronLeft className="w-5 h-5" />
                        </button>
                        <button onClick={() => changeMonth(1)} className="p-1 hover:bg-white dark:hover:bg-gray-700 rounded-md shadow-sm transition-all text-gray-600 dark:text-gray-300">
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>
                </div>
                
                <div className="flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                    <button onClick={goToToday} className="flex-1 sm:flex-none px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 transition-colors">
                        Today
                    </button>
                    <button onClick={() => setShowDrafts(!showDrafts)} className={`flex-1 sm:flex-none px-4 py-2 text-sm font-medium rounded-xl border transition-colors flex items-center justify-center gap-2 ${showDrafts ? 'bg-pink-50 dark:bg-pink-900/20 text-pink-600 dark:text-pink-400 border-pink-200 dark:border-pink-800' : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-700'}`}>
                        {showDrafts ? <PanelRightClose className="w-4 h-4"/> : <PanelRightOpen className="w-4 h-4"/>}
                        <span className="hidden sm:inline">{showDrafts ? 'Hide Drafts' : 'Show Drafts'}</span>
                        <span className="sm:hidden">Drafts</span>
                    </button>
                    <button onClick={() => handleDayClick(new Date())} className="hidden sm:flex items-center gap-2 px-4 py-2 text-sm font-bold bg-pink-500 hover:bg-pink-600 text-white rounded-xl transition-colors shadow-lg shadow-pink-500/20">
                        <Plus className="w-4 h-4" /> New Post
                    </button>
                </div>
            </div>

            {/* Calendar Grid */}
            <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-800 flex-1 flex flex-col overflow-hidden">
                <div className="grid grid-cols-7 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-800/50 shrink-0">
                    {DAYS.map(day => (
                        <div key={day} className="py-2 sm:py-3 text-center text-[10px] sm:text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-widest">
                        {day}
                        </div>
                    ))}
                </div>

                <div className="grid grid-cols-7 flex-1 auto-rows-fr bg-gray-100 dark:bg-gray-800 border-b border-gray-100 dark:border-gray-800 overflow-y-auto custom-scrollbar">
                    {calendarDays.map((dayObj, index) => {
                        const dayPosts = getPostsForDate(dayObj.date);
                        const isToday = new Date().toDateString() === dayObj.date.toDateString();
                        
                        return (
                            <DroppableDayCell 
                                key={index} 
                                date={dayObj.date} 
                                onClick={() => handleDayClick(dayObj.date)}
                                isCurrentMonth={dayObj.isCurrentMonth}
                                isToday={isToday}
                            >
                                {/* Posts List */}
                                <div className="flex-1 flex flex-col gap-1.5 mt-1 min-h-[20px]">
                                    {dayPosts.map(post => {
                                        const postTime = post.scheduledDate ? new Date(post.scheduledDate) : null;
                                        return (
                                            <DraggableEvent key={post.id} post={post} onClick={(e) => handlePostClick(e, post)}>
                                                <div className={`
                                                    flex items-center gap-1 sm:gap-2 p-0.5 sm:p-1.5 rounded-md sm:rounded-lg border shadow-sm transition-all hover:scale-[1.02] active:scale-95 cursor-grab active:cursor-grabbing
                                                    bg-pink-50 dark:bg-pink-900/10 border-pink-100 dark:border-pink-900/20
                                                `}>
                                                    <div className="w-6 h-6 sm:w-8 sm:h-8 rounded sm:rounded-md bg-gray-200 dark:bg-gray-700 overflow-hidden shrink-0 relative">
                                                        {post.mediaType === 'video' ? (
                                                            <>
                                                                <video src={post.imageUrl} className="w-full h-full object-cover" muted />
                                                                <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                                                                    <VideoIcon className="w-3 h-3 text-white" />
                                                                </div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <img src={post.imageUrl} alt="" className="w-full h-full object-cover" />
                                                                {post.mediaType === 'carousel' && (
                                                                     <div className="absolute top-0.5 right-0.5 bg-black/50 p-0.5 rounded-full">
                                                                        <Layers className="w-2 h-2 text-white" />
                                                                    </div>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                    <div className="hidden md:block min-w-0 flex-1">
                                                        <div className="flex items-center gap-1 text-[10px] font-semibold text-gray-900 dark:text-white truncate">
                                                            {postTime && (
                                                                <span className="text-gray-500 dark:text-gray-400 font-normal">
                                                                    {postTime.toLocaleTimeString([], {hour: 'numeric', minute:'2-digit'}).toLowerCase()}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate leading-tight">
                                                            {post.caption || 'No caption'}
                                                        </div>
                                                    </div>
                                                </div>
                                            </DraggableEvent>
                                        );
                                    })}
                                </div>
                            </DroppableDayCell>
                        );
                    })}
                </div>
            </div>
        </div>

        {/* Mobile Backdrop for Sidebar */}
        {showDrafts && (
            <div 
                className="fixed inset-0 bg-black/50 z-40 lg:hidden backdrop-blur-sm animate-fadeIn" 
                onClick={() => setShowDrafts(false)}
            />
        )}

        {/* Drafts Sidebar */}
        <div className={`
            fixed inset-y-0 right-0 z-50 w-72 bg-white dark:bg-gray-900 shadow-2xl border-l border-gray-100 dark:border-gray-800
            transform transition-transform duration-300 ease-in-out flex flex-col
            lg:translate-x-0 lg:static lg:z-auto lg:w-80 lg:shadow-sm lg:rounded-2xl lg:border
            ${showDrafts ? 'translate-x-0' : 'translate-x-full lg:hidden'}
        `}>
            <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-gray-900 dark:text-white">Drafts</h3>
                    <p className="text-xs text-gray-500">Drag to calendar to schedule</p>
                </div>
                <div className="flex items-center gap-2">
                    <span className="bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400 text-xs font-bold px-2 py-1 rounded-full">
                        {drafts.length}
                    </span>
                    <button onClick={() => setShowDrafts(false)} className="lg:hidden p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                            <X className="w-5 h-5" />
                    </button>
                </div>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                {drafts.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center text-gray-400 space-y-2 opacity-60">
                        <ImageIcon className="w-8 h-8" />
                        <p className="text-sm">No drafts found</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-2 gap-3">
                        {drafts.map(post => (
                            <DraggableDraft key={post.id} post={post} />
                        ))}
                    </div>
                )}
            </div>
        </div>

        {/* Modal Overlay */}
        {isModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm">
                <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-scaleIn">
                    <div className="p-4 border-b border-gray-100 dark:border-gray-800 flex justify-between items-center bg-gray-50 dark:bg-gray-800">
                        <h3 className="font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            {modalMode === 'create' ? <Plus className="w-4 h-4 text-pink-500" /> : <Clock className="w-4 h-4 text-pink-500" />}
                            {modalMode === 'create' ? 'New Post' : 'Edit Event'}
                        </h3>
                        <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>
                    
                    <div className="p-6 space-y-5">
                        {/* Image Preview */}
                        <div className="flex gap-4">
                            <div className="w-24 h-24 rounded-xl bg-gray-100 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 overflow-hidden shrink-0 relative group">
                                <img src={formImage} className="w-full h-full object-cover" alt="Preview" />
                                {modalMode === 'create' && (
                                    <div className="absolute inset-0 flex items-center justify-center bg-black/30 text-white text-[10px] font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                                        Random
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-1">Date & Time</label>
                                    <input 
                                        type="datetime-local"
                                        value={formDate}
                                        onChange={(e) => setFormDate(e.target.value)}
                                        className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 outline-none transition-all"
                                    />
                                </div>
                                {modalMode === 'edit' && (
                                    <button 
                                        onClick={handleUnschedule}
                                        className="text-xs text-orange-500 hover:text-orange-600 font-medium flex items-center gap-1"
                                    >
                                        <CalendarIcon className="w-3 h-3" /> Move to Drafts
                                    </button>
                                )}
                            </div>
                        </div>
                        
                        {/* Caption */}
                        <div>
                            <label className="block text-xs font-bold text-gray-500 dark:text-gray-400 uppercase mb-2">Caption</label>
                            <textarea 
                                value={formCaption}
                                onChange={(e) => setFormCaption(e.target.value)}
                                placeholder="Write a caption..."
                                className="w-full p-3 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-900 dark:text-white resize-none h-24 focus:ring-2 focus:ring-pink-500 outline-none transition-all placeholder:text-gray-400"
                            />
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="p-4 border-t border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800 flex justify-between items-center">
                        {modalMode === 'edit' ? (
                            <button 
                                onClick={handleDelete}
                                className="text-red-500 hover:text-red-600 p-2 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                title="Delete Post"
                            >
                                <Trash2 className="w-5 h-5" />
                            </button>
                        ) : (
                            <div></div> 
                        )}
                        <div className="flex gap-3">
                            <button 
                                onClick={() => setIsModalOpen(false)} 
                                className="px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-xl transition-colors"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={handleSave} 
                                className="px-6 py-2 text-sm font-bold bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:bg-black dark:hover:bg-gray-100 rounded-xl transition-colors shadow-lg shadow-gray-200 dark:shadow-none"
                            >
                                {modalMode === 'create' ? 'Create Post' : 'Save Changes'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        <DragOverlay>
            {activeDragItem ? (
                <div className="w-24 h-24 rounded-xl overflow-hidden shadow-2xl ring-2 ring-pink-500 cursor-grabbing relative z-50 bg-black">
                     {activeDragItem.mediaType === 'video' ? (
                        <video src={activeDragItem.imageUrl} className="w-full h-full object-cover" />
                     ) : (
                        <img src={activeDragItem.imageUrl} className="w-full h-full object-cover" alt="Dragging" />
                     )}
                </div>
            ) : null}
        </DragOverlay>
        
        </div>
    </DndContext>
  );
};