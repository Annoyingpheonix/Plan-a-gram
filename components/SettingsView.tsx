import React, { useState } from 'react';
import { Moon, Sun, Bell, Shield, CreditCard, LogOut, ChevronRight, Laptop, Smartphone, Mail, Lock } from 'lucide-react';
import { UserProfile, AppView } from '../types';

interface SettingsViewProps {
  darkMode: boolean;
  toggleDarkMode: () => void;
  user: UserProfile;
  onLogout: () => void;
  onNavigate: (view: AppView) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ darkMode, toggleDarkMode, user, onLogout, onNavigate }) => {
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [pushNotifs, setPushNotifs] = useState(false);

  return (
    <div className="max-w-4xl mx-auto space-y-6 animate-fadeIn pb-10">
       <div className="bg-white dark:bg-gray-900 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-800">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Account Settings</h2>

        {/* Section: Appearance */}
        <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Appearance</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
                <button 
                    onClick={toggleDarkMode}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors"
                >
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-white text-gray-600 shadow-sm'}`}>
                            {darkMode ? <Moon className="w-5 h-5" /> : <Sun className="w-5 h-5" />}
                        </div>
                        <div className="text-left">
                            <div className="font-semibold text-gray-900 dark:text-white">Theme Preference</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">{darkMode ? 'Dark Mode is on' : 'Light Mode is on'}</div>
                        </div>
                    </div>
                    <div className={`w-12 h-6 rounded-full p-1 transition-colors ${darkMode ? 'bg-pink-500' : 'bg-gray-300'}`}>
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${darkMode ? 'translate-x-6' : 'translate-x-0'}`} />
                    </div>
                </button>
            </div>
        </div>

        {/* Section: Notifications */}
        <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Notifications</h3>
            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700">
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 rounded-lg">
                            <Mail className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Email Notifications</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">Receive weekly performance reports</div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setEmailNotifs(!emailNotifs)}
                        className={`w-12 h-6 rounded-full p-1 transition-colors ${emailNotifs ? 'bg-pink-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${emailNotifs ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>
                <div className="p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 dark:bg-purple-900/20 text-purple-600 dark:text-purple-400 rounded-lg">
                            <Bell className="w-5 h-5" />
                        </div>
                        <div>
                            <div className="font-semibold text-gray-900 dark:text-white">Push Notifications</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">Get alerted for scheduled posts</div>
                        </div>
                    </div>
                    <button 
                        onClick={() => setPushNotifs(!pushNotifs)}
                        className={`w-12 h-6 rounded-full p-1 transition-colors ${pushNotifs ? 'bg-pink-500' : 'bg-gray-300 dark:bg-gray-600'}`}
                    >
                        <div className={`w-4 h-4 rounded-full bg-white shadow-sm transform transition-transform ${pushNotifs ? 'translate-x-6' : 'translate-x-0'}`} />
                    </button>
                </div>
            </div>
        </div>

        {/* Section: Subscription */}
        <div className="mb-8">
            <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Subscription</h3>
            <div className="bg-gradient-to-r from-gray-900 to-gray-800 dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 text-white relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-6 opacity-10">
                    <CreditCard className="w-32 h-32" />
                 </div>
                 <div className="relative z-10 flex justify-between items-center">
                    <div>
                        <div className="text-sm font-medium text-gray-300 mb-1">Current Plan</div>
                        <div className="text-2xl font-bold mb-2">Plan-a-gram Pro</div>
                        <div className="text-xs bg-white/10 px-2 py-1 rounded inline-block">Renews on Oct 24, 2024</div>
                    </div>
                    <button 
                        onClick={() => onNavigate(AppView.BILLING)}
                        className="px-4 py-2 bg-white text-gray-900 rounded-lg text-sm font-bold hover:bg-gray-100 transition-colors shadow-lg"
                    >
                        Manage Billing
                    </button>
                 </div>
            </div>
        </div>

        {/* Section: Login & Security */}
        <div className="mb-8">
             <h3 className="text-sm font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">Login & Security</h3>
             <div className="bg-gray-50 dark:bg-gray-800 rounded-xl overflow-hidden border border-gray-100 dark:border-gray-700">
                <button className="w-full flex items-center justify-between p-4 hover:bg-gray-100 dark:hover:bg-gray-700/50 transition-colors border-b border-gray-100 dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <Lock className="w-5 h-5 text-gray-400" />
                        <span className="font-medium text-gray-700 dark:text-gray-200">Change Password</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                </button>
                <div className="p-4 flex items-center justify-between border-b border-gray-100 dark:border-gray-700">
                     <div className="flex items-center gap-3">
                        <Shield className="w-5 h-5 text-green-500" />
                        <div>
                            <span className="font-medium text-gray-700 dark:text-gray-200">Two-Factor Authentication</span>
                            <div className="text-xs text-gray-500">Enabled via Authenticator App</div>
                        </div>
                    </div>
                    <span className="text-xs font-bold text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded">Active</span>
                </div>
                <div className="p-4">
                    <div className="text-xs font-bold text-gray-400 uppercase mb-2">Active Sessions</div>
                    <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-300">
                        <Laptop className="w-4 h-4" />
                        <span>Chrome on MacOS (This device)</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500"></span>
                    </div>
                </div>
             </div>
        </div>

        {/* Danger Zone */}
        <div>
             <h3 className="text-sm font-bold text-red-500 uppercase tracking-wider mb-4">Danger Zone</h3>
             <div className="border border-red-100 dark:border-red-900/30 rounded-xl p-4 bg-red-50 dark:bg-red-900/10 flex items-center justify-between">
                 <div>
                    <div className="font-bold text-gray-900 dark:text-white">Delete Account</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400">Permanently delete your account and all data.</div>
                 </div>
                 <button className="px-4 py-2 border border-red-200 dark:border-red-800 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg text-sm font-medium transition-colors">
                    Delete
                 </button>
             </div>
        </div>

       </div>
    </div>
  );
};