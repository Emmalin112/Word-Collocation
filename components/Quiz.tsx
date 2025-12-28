
import React, { useState, useEffect } from 'react';
import { QuizQuestion } from '../types';
import { 
  CheckCircle, 
  XCircle, 
  ChevronRight, 
  RotateCcw, 
  Trophy, 
  Flame, 
  Star, 
  Zap,
  Target,
  Award,
  HelpCircle
} from 'lucide-react';

interface QuizProps {
  questions: QuizQuestion[];
  word: string;
  onComplete: () => void;
}

const Quiz: React.FC<QuizProps> = ({ questions, word, onComplete }) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [highScore, setHighScore] = useState(0);
  const [showCombo, setShowCombo] = useState(false);

  useEffect(() => {
    const savedHighScore = localStorage.getItem('colloMaster_highScore') || '0';
    setHighScore(parseInt(savedHighScore));
  }, []);

  const handleOptionSelect = (option: string) => {
    if (selectedOption !== null) return;
    
    setSelectedOption(option);
    const correct = option === questions[currentIndex].correctAnswer;
    setIsCorrect(correct);
    
    if (correct) {
      const newStreak = streak + 1;
      setStreak(newStreak);
      setMaxStreak(Math.max(maxStreak, newStreak));
      
      // Calculate points: Base 100 + (streak bonus)
      const pointsAdded = 100 + (newStreak > 1 ? (newStreak - 1) * 50 : 0);
      setScore(s => s + pointsAdded);
      
      if (newStreak >= 2) {
        setShowCombo(true);
        setTimeout(() => setShowCombo(false), 1500);
      }
    } else {
      setStreak(0);
    }
  };

  const nextQuestion = () => {
    if (currentIndex < questions.length - 1) {
      setCurrentIndex(c => c + 1);
      setSelectedOption(null);
      setIsCorrect(null);
    } else {
      finishQuiz();
    }
  };

  const finishQuiz = () => {
    if (score > highScore) {
      localStorage.setItem('colloMaster_highScore', score.toString());
      setHighScore(score);
    }
    setQuizFinished(true);
  };

  const getRank = () => {
    const percentage = (score / (questions.length * 200)) * 100; // rough estimate for master
    if (percentage >= 85) return { name: "Collocation Master", color: "text-amber-500", icon: <Award className="w-8 h-8" /> };
    if (percentage >= 60) return { name: "Advanced Scholar", color: "text-blue-500", icon: <Trophy className="w-8 h-8" /> };
    if (percentage >= 30) return { name: "Academic Aspirant", color: "text-emerald-500", icon: <Target className="w-8 h-8" /> };
    return { name: "Beginner Learner", color: "text-slate-500", icon: <Star className="w-8 h-8" /> };
  };

  if (quizFinished) {
    const rank = getRank();
    const isNewBest = score >= highScore && score > 0;

    return (
      <div className="max-w-2xl mx-auto p-8 bg-white rounded-3xl border border-slate-200 shadow-2xl text-center animate-in fade-in zoom-in duration-500">
        <div className={`inline-flex p-4 rounded-full bg-slate-50 mb-6 ${rank.color}`}>
          {rank.icon}
        </div>
        
        <h3 className="text-3xl font-black text-slate-900 mb-2">Practice Complete!</h3>
        <p className={`text-xl font-bold mb-8 ${rank.color}`}>{rank.name}</p>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Final Score</p>
            <p className="text-3xl font-black text-blue-600">{score}</p>
            {isNewBest && <p className="text-[10px] font-bold text-emerald-500 mt-1">NEW PERSONAL BEST!</p>}
          </div>
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Max Streak</p>
            <p className="text-3xl font-black text-orange-500 flex items-center justify-center gap-2">
              {maxStreak} <Flame className="w-6 h-6 fill-orange-500" />
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <button 
            onClick={onComplete}
            className="w-full py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-blue-100 active:scale-[0.98]"
          >
            <RotateCcw className="w-5 h-5" /> Master Another Word
          </button>
          <p className="text-slate-400 text-xs font-medium mt-4">High Score: {highScore}</p>
        </div>
      </div>
    );
  }

  const current = questions[currentIndex];
  const progress = ((currentIndex) / questions.length) * 100;

  return (
    <div className="max-w-2xl mx-auto overflow-hidden">
      {/* Game HUD */}
      <div className="mb-6 flex items-center justify-between px-2">
        <div className="flex items-center gap-4">
          <div className="flex flex-col">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</span>
            <span className="text-xl font-black text-blue-600 tabular-nums">{score}</span>
          </div>
          {streak > 0 && (
            <div className="flex flex-col animate-bounce">
              <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">Streak</span>
              <span className="text-xl font-black text-orange-500 flex items-center gap-1">
                {streak} <Flame className="w-4 h-4 fill-orange-500" />
              </span>
            </div>
          )}
        </div>
        
        <div className="text-right">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Question</span>
          <p className="text-lg font-bold text-slate-700">{currentIndex + 1} <span className="text-slate-300">/ {questions.length}</span></p>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-2 bg-slate-100 rounded-full mb-8 overflow-hidden">
        <div 
          className="h-full bg-blue-500 transition-all duration-500 ease-out rounded-full"
          style={{ width: `${progress}%` }}
        />
      </div>

      <div className="relative p-8 bg-white rounded-3xl border border-slate-200 shadow-xl">
        {showCombo && (
          <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-orange-500 text-white px-4 py-1 rounded-full font-black text-sm shadow-lg animate-bounce z-10 whitespace-nowrap">
            {streak}X COMBO! 🔥
          </div>
        )}

        <div className="mb-8">
          <p className="text-2xl font-bold text-slate-800 leading-relaxed text-center">
            {current.sentence.split('____').map((part, i, arr) => (
              <React.Fragment key={i}>
                {part}
                {i < arr.length - 1 && (
                  <span className={`inline-block min-w-[100px] border-b-4 mx-1 ${selectedOption ? (isCorrect ? 'border-emerald-500 text-emerald-600' : 'border-rose-500 text-rose-600') : 'border-blue-200'}`}>
                    {selectedOption || '____'}
                  </span>
                )}
              </React.Fragment>
            ))}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-3 mb-8">
          {current.options.map((option, idx) => {
            let styles = "p-4 border-2 rounded-2xl text-left transition-all duration-200 flex justify-between items-center font-bold ";
            if (selectedOption === option) {
              styles += isCorrect ? "bg-emerald-50 border-emerald-500 text-emerald-700 scale-[1.02]" : "bg-rose-50 border-rose-500 text-rose-700 shake";
            } else if (selectedOption !== null && option === current.correctAnswer) {
              styles += "bg-emerald-50 border-emerald-500 text-emerald-700";
            } else {
              styles += "border-slate-100 hover:border-blue-200 bg-white hover:bg-slate-50 active:scale-95";
            }

            return (
              <button
                key={idx}
                disabled={selectedOption !== null}
                onClick={() => handleOptionSelect(option)}
                className={styles}
              >
                <span>{option}</span>
                {selectedOption === option && (
                  isCorrect ? <CheckCircle className="w-5 h-5" /> : <XCircle className="w-5 h-5" />
                )}
                {selectedOption !== null && option === current.correctAnswer && option !== selectedOption && (
                  <CheckCircle className="w-5 h-5" />
                )}
              </button>
            );
          })}
        </div>

        {selectedOption !== null && (
          <div className={`p-6 rounded-2xl animate-in slide-in-from-top-2 duration-300 ${isCorrect ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-800'}`}>
            <div className="flex items-start gap-3">
              <div className="mt-1">
                {/* Fixed the missing HelpCircle import */}
                {isCorrect ? <Zap className="w-5 h-5 text-emerald-500 fill-emerald-500" /> : <HelpCircle className="w-5 h-5 text-rose-500" />}
              </div>
              <div>
                <p className="font-black text-lg mb-1">{isCorrect ? 'Excellent!' : 'Learnable Moment!'}</p>
                <p className="text-sm font-medium opacity-90 leading-relaxed">{current.explanation}</p>
              </div>
            </div>
            
            <button
              onClick={nextQuestion}
              className="mt-6 w-full py-4 bg-slate-900 text-white rounded-xl font-bold hover:bg-slate-800 transition-colors flex items-center justify-center gap-2 group shadow-lg"
            >
              {currentIndex === questions.length - 1 ? 'See Final Score' : 'Continue Challenge'} <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        )}
      </div>

      <style>{`
        .shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake {
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
      `}</style>
    </div>
  );
};

export default Quiz;
