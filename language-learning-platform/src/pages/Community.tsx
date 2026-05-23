import { useState } from 'react';
import { Users, MessageSquare, Heart, Share2, Send, Plus } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';

export default function Community() {
  const { communityPosts, likePost, user } = useAppStore();
  const [newPost, setNewPost] = useState('');

  const handleLike = (postId: string) => {
    likePost(postId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-bold text-gray-800 mb-2">Community</h1>
        <p className="text-xl text-gray-600 mb-8">Connect with fellow language learners</p>

        {/* Create Post */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-8">
          <div className="flex items-start gap-4">
            <img
              src={user?.avatarUrl}
              alt={user?.username}
              className="w-12 h-12 rounded-full"
            />
            <div className="flex-1">
              <textarea
                value={newPost}
                onChange={(e) => setNewPost(e.target.value)}
                placeholder="Share your language learning journey..."
                className="w-full p-4 border border-gray-200 rounded-xl resize-none focus:outline-none focus:border-ocean-blue transition-colors"
                rows={3}
              />
              <div className="flex justify-end mt-4">
                <button className="bg-ocean-blue hover:bg-blue-600 text-white px-6 py-2 rounded-lg font-semibold transition-colors flex items-center gap-2">
                  <Send size={20} />
                  Post
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Posts */}
        <div className="space-y-6">
          {communityPosts.map((post) => (
            <div key={post.id} className="bg-white p-6 rounded-2xl shadow-lg hover:shadow-xl transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <img
                    src={post.avatarUrl}
                    alt={post.username}
                    className="w-12 h-12 rounded-full"
                  />
                  <div>
                    <p className="font-semibold text-gray-800">{post.username}</p>
                    <p className="text-sm text-gray-500">{post.language}</p>
                  </div>
                </div>
                <span className="text-sm text-gray-400">{post.createdAt}</span>
              </div>

              <h3 className="text-xl font-bold text-gray-800 mb-3">{post.title}</h3>
              <p className="text-gray-600 mb-6">{post.content}</p>

              <div className="flex items-center gap-6 border-t pt-4">
                <button
                  onClick={() => handleLike(post.id)}
                  className="flex items-center gap-2 text-gray-600 hover:text-red-500 transition-colors"
                >
                  <Heart size={20} />
                  <span>{post.likes}</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-ocean-blue transition-colors">
                  <MessageSquare size={20} />
                  <span>{post.comments}</span>
                </button>
                <button className="flex items-center gap-2 text-gray-600 hover:text-green-500 transition-colors">
                  <Share2 size={20} />
                  <span>Share</span>
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Leaderboard Preview */}
        <div className="mt-12 bg-gradient-to-br from-ocean-blue to-blue-700 p-8 rounded-2xl text-white">
          <div className="flex items-center gap-4 mb-6">
            <Trophy className="w-10 h-10" />
            <h2 className="text-2xl font-bold">Weekly Leaderboard</h2>
          </div>
          <div className="space-y-4">
            {[
              { rank: 1, name: 'JapaneseFan', xp: 2450 },
              { rank: 2, name: 'KoreanDream', xp: 2100 },
              { rank: 3, name: 'EnglishPro', xp: 1890 },
            ].map((user) => (
              <div key={user.rank} className="flex items-center justify-between bg-white/10 p-4 rounded-xl">
                <div className="flex items-center gap-4">
                  <span className="text-2xl font-bold w-8">{user.rank}</span>
                  <span className="font-semibold">{user.name}</span>
                </div>
                <span className="font-bold">{user.xp} XP</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function Trophy({ className }: { className?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
      <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
      <path d="M4 22h16" />
      <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
      <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
      <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
    </svg>
  );
}
