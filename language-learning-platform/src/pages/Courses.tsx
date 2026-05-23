import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Filter, Clock, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export default function Courses() {
  const { id } = useParams();
  const { courses, userProgress } = useAppStore();
  const [filter, setFilter] = useState('all');
  const [languageFilter, setLanguageFilter] = useState('all');

  if (id) {
    return <CourseDetail courseId={id} />;
  }

  const filteredCourses = courses.filter((course) => {
    const levelMatch = filter === 'all' || course.level === filter;
    const languageMatch = languageFilter === 'all' || course.language === languageFilter;
    return levelMatch && languageMatch;
  });

  const getProgress = (courseId: string) => {
    const progress = userProgress.find(p => p.courseId === courseId);
    if (!progress) return 0;
    const course = courses.find(c => c.id === courseId);
    if (!course) return 0;
    return Math.round((progress.completedLessons / course.lessonCount) * 100);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-8">Browse Courses</h1>

        {/* Filters */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-600" />
              <span className="font-semibold text-gray-700">Level:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'beginner', 'elementary', 'intermediate', 'advanced'].map((level) => (
                <button
                  key={level}
                  onClick={() => setFilter(level)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    filter === level
                      ? 'bg-ocean-blue text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {level.charAt(0).toUpperCase() + level.slice(1)}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6 mt-4 pt-4 border-t">
            <div className="flex items-center gap-2">
              <Filter size={20} className="text-gray-600" />
              <span className="font-semibold text-gray-700">Language:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {['all', 'english', 'japanese', 'korean'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setLanguageFilter(lang)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                    languageFilter === lang
                      ? 'bg-vibrant-orange text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {lang.charAt(0).toUpperCase() + lang.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Course Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredCourses.map((course) => {
            const progress = getProgress(course.id);
            return (
              <Link
                key={course.id}
                to={`/courses/${course.id}`}
                className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
              >
                <div className="relative h-48">
                  <img
                    src={course.thumbnailUrl}
                    alt={course.title}
                    className="w-full h-full object-cover"
                  />
                  {progress > 0 && (
                    <div className="absolute top-4 right-4 bg-white px-3 py-1 rounded-full text-sm font-bold text-ocean-blue shadow">
                      {progress}%
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="px-3 py-1 bg-blue-100 text-ocean-blue rounded-full text-xs font-semibold">
                      {course.level}
                    </span>
                    <span className="px-3 py-1 bg-orange-100 text-vibrant-orange rounded-full text-xs font-semibold">
                      {course.language}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-gray-800 mb-2">{course.title}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2">{course.description}</p>
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <BookOpen size={16} />
                      {course.lessonCount} lessons
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock size={16} />
                      {Math.round(course.duration / 60)}h
                    </span>
                  </div>
                  {progress > 0 && (
                    <div className="mt-4">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-ocean-blue h-2 rounded-full transition-all duration-500"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </Link>
            );
          })}
        </div>

        {filteredCourses.length === 0 && (
          <div className="text-center py-16">
            <p className="text-xl text-gray-500">No courses found matching your filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CourseDetail({ courseId }: { courseId: string }) {
  const { courses, userProgress, updateProgress } = useAppStore();
  const course = courses.find(c => c.id === courseId);
  const [activeTab, setActiveTab] = useState('lessons');

  if (!course) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Course not found</h2>
          <Link to="/courses" className="text-ocean-blue hover:underline">
            Back to courses
          </Link>
        </div>
      </div>
    );
  }

  const progress = userProgress.find(p => p.courseId === courseId);
  const percentage = progress ? Math.round((progress.completedLessons / course.lessonCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-ocean-blue to-blue-700 text-white py-12 px-4">
        <div className="max-w-7xl mx-auto">
          <Link to="/courses" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-6 transition-colors">
            <ChevronLeft size={20} />
            <span>Back to Courses</span>
          </Link>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="px-4 py-2 bg-white/20 rounded-full text-sm font-semibold">
                  {course.level}
                </span>
                <span className="px-4 py-2 bg-white/20 rounded-full text-sm font-semibold">
                  {course.language}
                </span>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold mb-4">{course.title}</h1>
              <p className="text-xl text-white/90 mb-6">{course.description}</p>
              <div className="flex flex-wrap gap-6 text-lg">
                <div className="flex items-center gap-2">
                  <BookOpen size={24} />
                  <span>{course.lessonCount} Lessons</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock size={24} />
                  <span>{Math.round(course.duration / 60)}h Total</span>
                </div>
              </div>
            </div>
            <div className="lg:justify-self-end">
              <img
                src={course.thumbnailUrl}
                alt={course.title}
                className="w-full max-w-md rounded-2xl shadow-2xl"
              />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Progress Bar */}
        {percentage > 0 && (
          <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
            <div className="flex items-center justify-between mb-4">
              <span className="text-lg font-semibold text-gray-800">Your Progress</span>
              <span className="text-2xl font-bold text-ocean-blue">{percentage}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4">
              <div
                className="bg-gradient-to-r from-ocean-blue to-vibrant-orange h-4 rounded-full transition-all duration-500"
                style={{ width: `${percentage}%` }}
              />
            </div>
            <p className="text-gray-600 mt-2">
              {progress?.completedLessons || 0} of {course.lessonCount} lessons completed
            </p>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-4 mb-8 border-b">
          {['lessons', 'content', 'reviews'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 font-semibold transition-colors ${
                activeTab === tab
                  ? 'text-ocean-blue border-b-2 border-ocean-blue'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.charAt(0).toUpperCase() + tab.slice(1)}
            </button>
          ))}
        </div>

        {/* Lessons Tab */}
        {activeTab === 'lessons' && (
          <div className="space-y-4">
            {course.lessons.length > 0 ? (
              course.lessons.map((lesson, index) => (
                <div
                  key={lesson.id}
                  className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-ocean-blue to-vibrant-orange rounded-full flex items-center justify-center text-white font-bold text-lg">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="text-xl font-bold text-gray-800">{lesson.title}</h3>
                        <p className="text-gray-600">{lesson.type}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => updateProgress(courseId, true)}
                      className="bg-ocean-blue hover:bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold transition-colors flex items-center gap-2"
                    >
                      Start Lesson
                      <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white p-12 rounded-2xl shadow-lg text-center">
                <BookOpen size={64} className="mx-auto text-gray-300 mb-4" />
                <p className="text-xl text-gray-500">Lessons coming soon!</p>
              </div>
            )}
          </div>
        )}

        {/* Content Tab */}
        {activeTab === 'content' && (
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Course Content</h2>
            <div className="prose max-w-none">
              <p className="text-gray-600 text-lg mb-4">
                This comprehensive course will guide you from absolute beginner to confident speaker.
                Each lesson builds on the previous one, ensuring a solid foundation in your target language.
              </p>
              <h3 className="text-xl font-bold text-gray-800 mt-8 mb-4">What you'll learn:</h3>
              <ul className="list-disc list-inside space-y-2 text-gray-600">
                <li>Essential vocabulary for everyday conversation</li>
                <li>Grammar rules and sentence structures</li>
                <li>Pronunciation and listening comprehension</li>
                <li>Reading and writing skills</li>
                <li>Cultural context and expressions</li>
              </ul>
            </div>
          </div>
        )}

        {/* Reviews Tab */}
        {activeTab === 'reviews' && (
          <div className="bg-white p-8 rounded-2xl shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Student Reviews</h2>
            <div className="text-center py-8">
              <p className="text-gray-500 text-lg">Reviews coming soon!</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
