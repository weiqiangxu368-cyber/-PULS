import { TrendingUp, Trophy, Clock, BookOpen, Target } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function Progress() {
  const { user, userProgress, courses, achievements, userAchievements } = useAppStore();

  const weeklyData = [
    { day: 'Mon', minutes: 45 },
    { day: 'Tue', minutes: 60 },
    { day: 'Wed', minutes: 30 },
    { day: 'Thu', minutes: 75 },
    { day: 'Fri', minutes: 40 },
    { day: 'Sat', minutes: 90 },
    { day: 'Sun', minutes: 55 },
  ];

  const totalMinutes = userProgress.reduce((sum, p) => sum + p.totalTime, 0);
  const totalLessons = userProgress.reduce((sum, p) => sum + p.completedLessons, 0);
  const accuracy = userProgress.length > 0 
    ? Math.round((userProgress.reduce((sum, p) => sum + (p.correctAnswers / (p.totalAnswers || 1)), 0) / userProgress.length) * 100)
    : 0;

  const stats = [
    { icon: Clock, label: 'Total Time', value: `${totalMinutes} min`, color: 'text-blue-500', bg: 'bg-blue-50' },
    { icon: BookOpen, label: 'Lessons Completed', value: totalLessons, color: 'text-orange-500', bg: 'bg-orange-50' },
    { icon: TrendingUp, label: 'Accuracy', value: `${accuracy}%`, color: 'text-green-500', bg: 'bg-green-50' },
    { icon: Trophy, label: 'Achievements', value: `${userAchievements.length}/${achievements.length}`, color: 'text-purple-500', bg: 'bg-purple-50' },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Your Progress</h1>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {stats.map((stat, index) => (
            <div key={index} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className={`w-14 h-14 ${stat.bg} rounded-xl flex items-center justify-center mb-4`}>
                <stat.icon className={`w-7 h-7 ${stat.color}`} />
              </div>
              <p className="text-3xl font-bold text-gray-800 mb-1">{stat.value}</p>
              <p className="text-gray-600">{stat.label}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Weekly Activity Chart */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Weekly Activity</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} />
                  <YAxis axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: 'none',
                      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                    }}
                  />
                  <Bar
                    dataKey="minutes"
                    fill="#1E88E5"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Course Progress */}
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Course Progress</h2>
            <div className="space-y-6">
              {courses.map((course) => {
                const progress = userProgress.find(p => p.courseId === course.id);
                const percentage = progress 
                  ? Math.round((progress.completedLessons / course.lessonCount) * 100)
                  : 0;

                return (
                  <div key={course.id}>
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={course.thumbnailUrl}
                          alt={course.title}
                          className="w-12 h-12 rounded-lg object-cover"
                        />
                        <div>
                          <h3 className="font-semibold text-gray-800">{course.title}</h3>
                          <p className="text-sm text-gray-500">
                            {progress?.completedLessons || 0}/{course.lessonCount} lessons
                          </p>
                        </div>
                      </div>
                      <span className="text-lg font-bold text-ocean-blue">{percentage}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-gradient-to-r from-ocean-blue to-vibrant-orange h-3 rounded-full transition-all duration-500"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Achievements */}
        <div className="mt-12">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Achievements</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {achievements.map((achievement) => {
              const earned = userAchievements.some(a => a.achievementId === achievement.id);
              return (
                <div
                  key={achievement.id}
                  className={`p-6 rounded-2xl shadow-lg transition-all ${
                    earned
                      ? 'bg-gradient-to-br from-yellow-50 to-orange-50 border-2 border-yellow-400'
                      : 'bg-white opacity-60'
                  }`}
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 ${
                    earned ? 'bg-gradient-to-br from-yellow-400 to-orange-500' : 'bg-gray-200'
                  }`}>
                    <Trophy className={`w-8 h-8 ${earned ? 'text-white' : 'text-gray-400'}`} />
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{achievement.name}</h3>
                  <p className="text-gray-600">{achievement.description}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Learning Goals */}
        <div className="mt-12 bg-gradient-to-br from-ocean-blue to-blue-700 p-8 rounded-2xl text-white">
          <div className="flex items-center gap-4 mb-6">
            <Target className="w-10 h-10" />
            <h2 className="text-2xl font-bold">Daily Goal</h2>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg opacity-90 mb-1">Minutes today</p>
              <p className="text-4xl font-bold">45 <span className="text-xl opacity-75">/ 60</span></p>
            </div>
            <div className="w-32 h-32 relative">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="rgba(255,255,255,0.3)"
                  strokeWidth="12"
                  fill="none"
                />
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="white"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray="352"
                  strokeDashoffset="88"
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-2xl font-bold">75%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
