import React, { useState, useRef } from 'react';
import { UserProfile } from '../types';
import { Camera, Save, User, AtSign, FileText, Globe, CheckCircle2 } from 'lucide-react';
import { useToast } from './Toast';

interface ProfileViewProps {
  user: UserProfile;
  onUpdateUser: (updatedUser: UserProfile) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser }) => {
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio || 'Helping you grow on Instagram.\nDaily tips & tricks.\n👇 Get the free guide');
  const [website, setWebsite] = useState(user.website || 'linktr.ee/yourbrand');
  const [profilePic, setProfilePic] = useState(user.profilePic);
  const [isSaving, setIsSaving] = useState(false);
  const { showToast } = useToast();
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setProfilePic(url);
    }
  };

  const handleSave = () => {
    setIsSaving(true);
    // Simulate API call
    setTimeout(() => {
        onUpdateUser({
            ...user,
            fullName,
            username,
            profilePic,
            bio,
            website
        });
        setIsSaving(false);
        showToast('Profile updated successfully!', 'success');
    }, 800);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-10">
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Edit Profile</h2>
        
        <div className="flex flex-col md:flex-row gap-8">
            {/* Left Column: Avatar */}
            <div className="flex flex-col items-center space-y-4">
                <div className="relative group">
                    <div className="w-32 h-32 rounded-full p-[3px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600">
                        <div className="w-full h-full rounded-full border-4 border-white dark:border-gray-900 overflow-hidden bg-gray-100 relative">
                            <img src={profilePic} alt="Profile" className="w-full h-full object-cover" />
                        </div>
                    </div>
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 p-2 bg-gray-900 text-white rounded-full shadow-lg hover:bg-black transition-colors"
                    >
                        <Camera className="w-5 h-5" />
                    </button>
                    <input 
                        type="file" 
                        ref={fileInputRef} 
                        onChange={handleFileChange} 
                        className="hidden" 
                        accept="image/*"
                    />
                </div>
                <div className="text-center">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">Profile Photo</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">Recommended: 320 x 320px</p>
                </div>
            </div>

            {/* Right Column: Form */}
            <div className="flex-1 space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <User className="w-4 h-4 text-gray-400" /> Name
                        </label>
                        <input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
                            placeholder="Your full name"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                            <AtSign className="w-4 h-4 text-gray-400" /> Username
                        </label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
                            placeholder="username"
                        />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <FileText className="w-4 h-4 text-gray-400" /> Bio
                    </label>
                    <textarea
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        rows={4}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all resize-none"
                        placeholder="Tell your followers about yourself..."
                    />
                    <div className="flex justify-end mt-1">
                        <span className={`text-xs ${bio.length > 150 ? 'text-red-500' : 'text-gray-400'}`}>
                            {bio.length} / 150
                        </span>
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                        <Globe className="w-4 h-4 text-gray-400" /> Website
                    </label>
                    <input
                        type="text"
                        value={website}
                        onChange={(e) => setWebsite(e.target.value)}
                        className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-pink-500 focus:border-transparent outline-none transition-all"
                        placeholder="Link in bio URL"
                    />
                </div>

                <div className="pt-4 flex items-center gap-4">
                    <button
                        onClick={handleSave}
                        disabled={isSaving}
                        className="px-6 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 rounded-xl font-bold hover:bg-black dark:hover:bg-gray-100 transition-colors disabled:opacity-70 flex items-center gap-2"
                    >
                        {isSaving ? 'Saving...' : (
                            <>
                                <Save className="w-4 h-4" /> Save Changes
                            </>
                        )}
                    </button>
                </div>
            </div>
        </div>
      </div>

      {/* Preview Section */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800 opacity-70 hover:opacity-100 transition-opacity">
        <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">Profile Preview</h3>
        <div className="flex items-center gap-4 max-w-md">
             <div className="w-20 h-20 rounded-full p-[2px] bg-gradient-to-tr from-yellow-400 via-pink-500 to-purple-600 shrink-0">
                <img src={profilePic} alt="Preview" className="w-full h-full rounded-full border-2 border-white dark:border-gray-900 object-cover" />
            </div>
            <div className="min-w-0">
                <div className="font-bold text-gray-900 dark:text-white text-lg truncate">@{username}</div>
                <div className="text-sm text-gray-600 dark:text-gray-300 font-medium whitespace-pre-wrap">{fullName}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-wrap mt-1">{bio}</div>
                <div className="text-sm text-blue-900 dark:text-blue-400 font-medium mt-1 truncate">{website}</div>
            </div>
        </div>
      </div>
    </div>
  );
};