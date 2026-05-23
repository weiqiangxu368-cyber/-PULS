import { Link } from 'react-router-dom';
import { Globe, BookOpen, Trophy, Clock, ChevronRight, Brain } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export default function Home() {
  const { user, courses, userProgress, setCurrentLanguage, currentLanguage } = useAppStore();

  const languages = [
    { code: 'english', name: 'English', flag: '🇬🇧' },
    { code: 'japanese', name: '日本語', flag: '🇯🇵' },
    { code: 'korean', name: '한국어', flag: '🇰🇷' },
  ];

  const getCourseProgress = (courseId: string) => {
    const progress = userProgress.find(p => p.courseId === courseId);
    if (!progress) return { completed: 0, total: 0 };
    const course = courses.find(c => c.id === courseId);
    return { completed: progress.completedLessons, total: course?.lessonCount || 0 };
  };

  const stats = [
    { icon: BookOpen, label: 'Courses In Progress', value: userProgress.length },
    { icon: Trophy, label: 'Achievements', value: '1/3' },
    { icon: Clock, label: 'Total Time', value: '8h' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-ocean-blue to-blue-700 text-white py-16 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6 animate-float">
            Start Your Language Journey
          </h1>
          <p className="text-xl md:text-2xl mb-8 opacity-90">
            Learn English, Japanese, or Korean with fun, interactive lessons
          </p>
          
          {/* Language Selector */}
          <div className="mb-8">
            <p className="mb-4 text-lg">Choose your target language:</p>
            <div className="flex flex-wrap justify-center gap-4">
              {languages.map((lang) => (
                <button
                  key={lang.code}
                  onClick={() => setCurrentLanguage(lang.code as any)}
                  className={`flex items-center space-x-2 px-6 py-3 rounded-full text-lg font-semibold transition-all duration-300 ${
                    currentLanguage === lang.code
                      ? 'bg-vibrant-orange text-white shadow-lg scale-105'
                      : 'bg-white text-ocean-blue hover:bg-gray-100'
                  }`}
                >
                  <span className="text-2xl">{lang.flag}</span>
                  <span>{lang.name}</span>
                </button>
              ))}
            </div>
          </div>

          <Link
            to="/courses"
            className="inline-flex items-center space-x-2 bg-vibrant-orange hover:bg-orange-600 text-white px-8 py-4 rounded-full text-lg font-bold transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            <span>Browse Courses</span>
            <ChevronRight size={24} />
          </Link>
        </div>
      </div>

      {/* Stats Section */}
      {user && (
        <div className="max-w-7xl mx-auto px-4 py-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-8 text-center">Your Progress</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {stats.map((stat, index) => (
              <div
                key={index}
                className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow duration-300"
              >
                <stat.icon className="w-12 h-12 text-ocean-blue mb-4" />
                <p className="text-3xl font-bold text-gray-800">{stat.value}</p>
                <p className="text-gray-600">{stat.label}</p>
              </div>
            ))}
          </div>

          {/* Recommended Courses */}
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-8">Recommended for You</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {courses.slice(0, 4).map((course) => {
                const progress = getCourseProgress(course.id);
                const percentage = progress.total > 0 ? Math.round((progress.completed / progress.total) * 100) : 0;
                return (
                  <Link
                    key={course.id}
                    to={`/courses/${course.id}`}
                    className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-2"
                  >
                    <div className="h-48 overflow-hidden">
                      <img
                        src={course.thumbnailUrl}
                        alt={course.title}
                        className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                      />
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between mb-2">
                        <span className="px-3 py-1 bg-blue-100 text-ocean-blue rounded-full text-sm font-semibold">
                          {course.level}
                        </span>
                        <span className="text-gray-500 text-sm">{course.language}</span>
                      </div>
                      <h3 className="text-xl font-bold text-gray-800 mb-2">{course.title}</h3>
                      <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                      {percentage > 0 && (
                        <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                          <div
                            className="bg-ocean-blue h-2 rounded-full transition-all duration-500"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      )}
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{course.lessonCount} lessons</span>
                        <span>{Math.round(course.duration / 60)}h</span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Features Section */}
      <div className="bg-white py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-gray-800 mb-12 text-center">Why Choose LingoLearn?</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { icon: Globe, title: 'Multiple Languages', desc: 'Learn English, Japanese, and Korean all in one place' },
              { icon: Brain, title: 'Interactive Learning', desc: 'Engaging exercises and real-world practice scenarios' },
              { icon: Trophy, title: 'Track Progress', desc: 'Monitor your learning journey with detailed analytics' },
            ].map((feature, index) => (
              <div
                key={index}
                className="text-center p-8 bg-gradient-to-br from-blue-50 to-orange-50 rounded-2xl"
              >
                <feature.icon className="w-16 h-16 text-ocean-blue mx-auto mb-4" />
                <h3 className="text-xl font-bold text-gray-800 mb-3">{feature.title}</h3>
                <p className="text-gray-600">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
