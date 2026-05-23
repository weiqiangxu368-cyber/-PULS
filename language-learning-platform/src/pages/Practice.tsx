import { useState } from 'react';
import { Link, Routes, Route } from 'react-router-dom';
import { Brain, Book, Mic, Headphones, ChevronRight, Check, X } from 'lucide-react';
import { useAppStore } from '../stores/useAppStore';
import { mockVocabulary, mockGrammarQuestions } from '../utils/mockData';

export default function Practice() {
  const practiceTypes = [
    {
      path: 'vocabulary',
      icon: Book,
      title: 'Vocabulary',
      description: 'Learn new words with flashcards',
      color: 'from-blue-500 to-ocean-blue',
    },
    {
      path: 'grammar',
      icon: Brain,
      title: 'Grammar',
      description: 'Practice grammar rules',
      color: 'from-orange-500 to-vibrant-orange',
    },
    {
      path: 'speaking',
      icon: Mic,
      title: 'Speaking',
      description: 'Improve your pronunciation',
      color: 'from-green-500 to-green-600',
    },
    {
      path: 'listening',
      icon: Headphones,
      title: 'Listening',
      description: 'Train your ear',
      color: 'from-purple-500 to-purple-600',
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Routes>
        <Route index element={<PracticeMain practiceTypes={practiceTypes} />} />
        <Route path="vocabulary" element={<VocabularyPractice />} />
        <Route path="grammar" element={<GrammarPractice />} />
        <Route path="speaking" element={<SpeakingPractice />} />
        <Route path="listening" element={<ListeningPractice />} />
      </Routes>
    </div>
  );
}

function PracticeMain({ practiceTypes }: { practiceTypes: any[] }) {
  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <h1 className="text-4xl font-bold text-gray-800 mb-2">Practice</h1>
      <p className="text-xl text-gray-600 mb-12">Choose a practice type to get started</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {practiceTypes.map((type) => (
          <Link
            key={type.path}
            to={`/practice/${type.path}`}
            className="group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300"
          >
            <div className={`bg-gradient-to-br ${type.color} p-8 text-white`}>
              <type.icon className="w-16 h-16 mb-4" />
              <h3 className="text-2xl font-bold mb-2">{type.title}</h3>
              <p className="text-white/90 mb-6">{type.description}</p>
              <div className="flex items-center gap-2 font-semibold group-hover:gap-4 transition-all">
                <span>Start Practice</span>
                <ChevronRight size={20} />
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}

function VocabularyPractice() {
  const [currentCard, setCurrentCard] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [knownWords, setKnownWords] = useState<number[]>([]);

  const handleKnown = () => {
    if (!knownWords.includes(currentCard)) {
      setKnownWords([...knownWords, currentCard]);
    }
    nextCard();
  };

  const handleUnknown = () => {
    nextCard();
  };

  const nextCard = () => {
    setIsFlipped(false);
    setCurrentCard((prev) => (prev + 1) % mockVocabulary.length);
  };

  const progress = Math.round((knownWords.length / mockVocabulary.length) * 100);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/practice" className="inline-flex items-center gap-2 text-ocean-blue hover:underline mb-8">
        <ChevronRight className="rotate-180" size={20} />
        <span>Back to Practice</span>
      </Link>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Vocabulary Practice</h1>
        <p className="text-gray-600">Click the card to flip it</p>
      </div>

      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-xl shadow-lg mb-8">
        <div className="flex items-center justify-between mb-2">
          <span className="font-semibold text-gray-700">Progress</span>
          <span className="font-bold text-ocean-blue">{knownWords.length}/{mockVocabulary.length}</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className="bg-ocean-blue h-3 rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Flashcard */}
      <div
        className="perspective-1000 mx-auto max-w-lg"
        onClick={() => setIsFlipped(!isFlipped)}
      >
        <div
          className={`relative w-full h-80 transition-transform duration-600 transform-style-preserve-3d ${
            isFlipped ? 'rotate-y-180' : ''
          }`}
        >
          {/* Front */}
          <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-ocean-blue to-blue-700 rounded-2xl shadow-2xl flex items-center justify-center">
            <div className="text-center text-white p-8">
              <p className="text-lg mb-2 opacity-80">Word</p>
              <p className="text-4xl font-bold">{mockVocabulary[currentCard].word}</p>
            </div>
          </div>
          {/* Back */}
          <div className="absolute w-full h-full backface-hidden bg-gradient-to-br from-vibrant-orange to-orange-700 rounded-2xl shadow-2xl flex items-center justify-center rotate-y-180">
            <div className="text-center text-white p-8">
              <p className="text-lg mb-2 opacity-80">Translation</p>
              <p className="text-3xl font-bold mb-2">{mockVocabulary[currentCard].translation}</p>
              <p className="text-lg opacity-80">{mockVocabulary[currentCard].pronunciation}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Buttons */}
      <div className="flex justify-center gap-6 mt-12">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleUnknown();
          }}
          className="flex items-center gap-2 bg-red-500 hover:bg-red-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg"
        >
          <X size={24} />
          Don't Know
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleKnown();
          }}
          className="flex items-center gap-2 bg-green-500 hover:bg-green-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors shadow-lg"
        >
          <Check size={24} />
          Know It
        </button>
      </div>
    </div>
  );
}

function GrammarPractice() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (index: number) => {
    if (selectedAnswer !== null) return;
    setSelectedAnswer(index);
    if (index === mockGrammarQuestions[currentQuestion].correct) {
      setScore(score + 1);
    }
  };

  const nextQuestion = () => {
    if (currentQuestion < mockGrammarQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
      setSelectedAnswer(null);
    } else {
      setShowResult(true);
    }
  };

  const reset = () => {
    setCurrentQuestion(0);
    setSelectedAnswer(null);
    setScore(0);
    setShowResult(false);
  };

  if (showResult) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Link to="/practice" className="inline-flex items-center gap-2 text-ocean-blue hover:underline mb-8">
          <ChevronRight className="rotate-180" size={20} />
          <span>Back to Practice</span>
        </Link>

        <div className="text-center bg-white p-12 rounded-2xl shadow-xl">
          <div className="w-24 h-24 bg-gradient-to-br from-ocean-blue to-vibrant-orange rounded-full flex items-center justify-center mx-auto mb-6">
            <Trophy className="w-12 h-12 text-white" />
          </div>
          <h1 className="text-4xl font-bold text-gray-800 mb-4">Practice Complete!</h1>
          <p className="text-2xl text-gray-600 mb-8">
            You scored {score}/{mockGrammarQuestions.length}
          </p>
          <p className="text-lg text-gray-500 mb-8">
            {Math.round((score / mockGrammarQuestions.length) * 100)}% correct
          </p>
          <button
            onClick={reset}
            className="bg-ocean-blue hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  const question = mockGrammarQuestions[currentQuestion];

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/practice" className="inline-flex items-center gap-2 text-ocean-blue hover:underline mb-8">
        <ChevronRight className="rotate-180" size={20} />
        <span>Back to Practice</span>
      </Link>

      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-gray-800 mb-2">Grammar Practice</h1>
        <p className="text-gray-600">
          Question {currentQuestion + 1} of {mockGrammarQuestions.length}
        </p>
      </div>

      <div className="bg-white p-8 rounded-2xl shadow-xl">
        <h2 className="text-2xl font-bold text-gray-800 mb-8">{question.question}</h2>

        <div className="space-y-4">
          {question.options.map((option, index) => {
            let bgColor = 'bg-gray-50 hover:bg-gray-100';
            if (selectedAnswer !== null) {
              if (index === question.correct) {
                bgColor = 'bg-green-100 border-green-500';
              } else if (index === selectedAnswer) {
                bgColor = 'bg-red-100 border-red-500';
              }
            }

            return (
              <button
                key={index}
                onClick={() => handleAnswer(index)}
                disabled={selectedAnswer !== null}
                className={`w-full text-left p-6 rounded-xl border-2 transition-all ${bgColor} ${
                  selectedAnswer === null ? 'hover:border-ocean-blue' : ''
                }`}
              >
                <span className="text-lg font-semibold">{option}</span>
              </button>
            );
          })}
        </div>

        {selectedAnswer !== null && (
          <button
            onClick={nextQuestion}
            className="mt-8 w-full bg-ocean-blue hover:bg-blue-600 text-white px-8 py-4 rounded-xl font-bold text-lg transition-colors"
          >
            {currentQuestion < mockGrammarQuestions.length - 1 ? 'Next Question' : 'See Results'}
          </button>
        )}
      </div>
    </div>
  );
}

function SpeakingPractice() {
  const [isRecording, setIsRecording] = useState(false);

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/practice" className="inline-flex items-center gap-2 text-ocean-blue hover:underline mb-8">
        <ChevronRight className="rotate-180" size={20} />
        <span>Back to Practice</span>
      </Link>

      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Speaking Practice</h1>
        <div className="bg-white p-12 rounded-2xl shadow-xl">
          <div className="w-32 h-32 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <Mic className="w-16 h-16 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Repeat After Me!</h2>
          <p className="text-xl text-gray-600 mb-8">"Hello, how are you?"</p>
          <button
            onClick={() => setIsRecording(!isRecording)}
            className={`px-12 py-4 rounded-full font-bold text-lg transition-all ${
              isRecording
                ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
                : 'bg-ocean-blue hover:bg-blue-600 text-white'
            }`}
          >
            {isRecording ? 'Stop Recording' : 'Start Recording'}
          </button>
        </div>
      </div>
    </div>
  );
}

function ListeningPractice() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/practice" className="inline-flex items-center gap-2 text-ocean-blue hover:underline mb-8">
        <ChevronRight className="rotate-180" size={20} />
        <span>Back to Practice</span>
      </Link>

      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-800 mb-8">Listening Practice</h1>
        <div className="bg-white p-12 rounded-2xl shadow-xl">
          <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <Headphones className="w-16 h-16 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Listen Carefully</h2>
          <p className="text-gray-600 mb-8">Click the button to play audio</p>
          <button className="bg-purple-500 hover:bg-purple-600 text-white px-12 py-4 rounded-full font-bold text-lg transition-colors">
            Play Audio
          </button>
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
