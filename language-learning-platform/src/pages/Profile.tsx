import { useState } from 'react';
import { User, Settings, Bell, Globe, Trophy, LogOut, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAppStore } from '../stores/useAppStore';

export default function Profile() {
  const { user, logout, setCurrentLanguage, currentLanguage } = useAppStore();
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [dailyGoal, setDailyGoal] = useState(60);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const languages = [
    { code: 'english', name: 'English', flag: '🇬🇧' },
    { code: 'japanese', name: '日本語', flag: '🇯🇵' },
    { code: 'korean', name: '한국어', flag: '🇰🇷' },
  ];

  const menuItems = [
    { icon: Settings, label: 'Settings', onClick: () => {} },
    { icon: Trophy, label: 'Achievements', onClick: () => navigate('/progress') },
    { icon: Bell, label: 'Notifications', onClick: () => {} },
    { icon: Globe, label: 'Help & Support', onClick: () => {} },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Profile Header */}
        <div className="bg-gradient-to-br from-ocean-blue to-blue-700 p-8 rounded-2xl text-white mb-8">
          <div className="flex flex-col md:flex-row items-center gap-6">
            <img
              src={user?.avatarUrl}
              alt={user?.username}
              className="w-32 h-32 rounded-full border-4 border-white shadow-xl"
            />
            <div className="text-center md:text-left">
              <h1 className="text-3xl font-bold mb-2">{user?.username}</h1>
              <p className="text-white/80 mb-4">{user?.email}</p>
              <div className="flex items-center justify-center md:justify-start gap-4">
                <div className="text-center">
                  <p className="text-2xl font-bold">12</p>
                  <p className="text-sm opacity-80">Courses</p>
                </div>
                <div className="w-px h-10 bg-white/30" />
                <div className="text-center">
                  <p className="text-2xl font-bold">45</p>
                  <p className="text-sm opacity-80">Lessons</p>
                </div>
                <div className="w-px h-10 bg-white/30" />
                <div className="text-center">
                  <p className="text-2xl font-bold">8h</p>
                  <p className="text-sm opacity-80">Studied</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Language Selection */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Learning Language</h2>
          <div className="grid grid-cols-3 gap-4">
            {languages.map((lang) => (
              <button
                key={lang.code}
                onClick={() => setCurrentLanguage(lang.code as any)}
                className={`p-4 rounded-xl border-2 transition-all ${
                  currentLanguage === lang.code
                    ? 'border-ocean-blue bg-blue-50'
                    : 'border-gray-200 hover:border-ocean-blue'
                }`}
              >
                <span className="text-4xl mb-2 block">{lang.flag}</span>
                <span className="font-semibold text-gray-800">{lang.name}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Daily Goal */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">Daily Goal</h2>
          <div className="flex items-center gap-4">
            {[15, 30, 45, 60, 90].map((minutes) => (
              <button
                key={minutes}
                onClick={() => setDailyGoal(minutes)}
                className={`flex-1 py-3 rounded-xl font-semibold transition-all ${
                  dailyGoal === minutes
                    ? 'bg-ocean-blue text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {minutes} min
              </button>
            ))}
          </div>
        </div>

        {/* Notifications Toggle */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Bell className="w-6 h-6 text-gray-600" />
              <div>
                <h3 className="font-semibold text-gray-800">Notifications</h3>
                <p className="text-sm text-gray-500">Get daily reminders to study</p>
              </div>
            </div>
            <button
              onClick={() => setNotifications(!notifications)}
              className={`w-14 h-7 rounded-full transition-colors ${
                notifications ? 'bg-ocean-blue' : 'bg-gray-300'
              }`}
            >
              <div
                className={`w-5 h-5 bg-white rounded-full shadow transition-transform ${
                  notifications ? 'translate-x-8' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Menu Items */}
        <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-6">
          {menuItems.map((item, index) => (
            <button
              key={index}
              onClick={item.onClick}
              className="w-full flex items-center justify-between p-6 hover:bg-gray-50 transition-colors border-b last:border-b-0"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-gray-600" />
                </div>
                <span className="font-semibold text-gray-800">{item.label}</span>
              </div>
              <ChevronRight className="w-5 h-5 text-gray-400" />
            </button>
          ))}
        </div>

        {/* Logout Button */}
        <button
          onClick={handleLogout}
          className="w-full flex items-center justify-center gap-3 bg-red-50 hover:bg-red-100 text-red-600 p-6 rounded-2xl transition-colors font-semibold"
        >
          <LogOut className="w-6 h-6" />
          <span>Log Out</span>
        </button>
      </div>
    </div>
  );
}
