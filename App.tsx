
import React, { useState, useEffect, useMemo } from 'react';
import { 
  Search, BookOpen, GraduationCap, Zap, ChevronRight, Layout, Info, 
  HelpCircle, Compass, Volume2, Loader2, Bookmark, BookmarkCheck, Trash2, Library, Home, Filter, X, Copy, Check
} from 'lucide-react';
import { TestType, WordAnalysis, QuizQuestion, SavedCollocation, Collocation } from './types';
import { getCollocations, generatePracticeQuiz, generateSpeech } from './services/geminiService';
import { playRawPcm } from './services/audioService';
import CollocationGraph from './components/CollocationGraph';
import Quiz from './components/Quiz';

const App: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [testType, setTestType] = useState<TestType>(TestType.IELTS);
  const [analysis, setAnalysis] = useState<WordAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[] | null>(null);
  const [view, setView] = useState<'learn' | 'practice' | 'library'>('learn');
  const [playingAudio, setPlayingAudio] = useState<string | null>(null);
  const [savedCollocations, setSavedCollocations] = useState<SavedCollocation[]>([]);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  
  // Library filters
  const [libTestFilter, setLibTestFilter] = useState<TestType | 'All'>('All');
  const [libWordFilter, setLibWordFilter] = useState<string>('All');

  // Load saved collocations from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('colloMaster_saved');
    if (saved) {
      try {
        setSavedCollocations(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved collocations", e);
      }
    }
  }, []);

  // Save to localStorage whenever savedCollocations changes
  useEffect(() => {
    localStorage.setItem('colloMaster_saved', JSON.stringify(savedCollocations));
  }, [savedCollocations]);

  const resetToHome = () => {
    setAnalysis(null);
    setSearchTerm('');
    setView('learn');
    setQuizQuestions(null);
  };

  const handleSearch = async (termToSearch?: string) => {
    const term = termToSearch || searchTerm;
    if (!term.trim()) return;

    if (termToSearch) setSearchTerm(termToSearch);

    setLoading(true);
    setAnalysis(null);
    setQuizQuestions(null);
    setView('learn');

    try {
      const data = await getCollocations(term, testType);
      setAnalysis(data);
    } catch (error) {
      console.error("Failed to fetch analysis:", error);
      alert("Oops! Something went wrong while analyzing the word. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleSearch();
  };

  const handlePronounce = async (phrase: string) => {
    if (playingAudio) return;
    setPlayingAudio(phrase);
    try {
      const base64Audio = await generateSpeech(phrase);
      if (base64Audio) {
        await playRawPcm(base64Audio);
      }
    } catch (error) {
      console.error("Pronunciation failed:", error);
    } finally {
      setPlayingAudio(null);
    }
  };

  const handleCopy = (phrase: string, uniqueId: string) => {
    navigator.clipboard.writeText(phrase).then(() => {
      setCopiedId(uniqueId);
      setTimeout(() => setCopiedId(null), 2000);
    });
  };

  const startPractice = async () => {
    if (!analysis) return;
    setLoading(true);
    try {
      const questions = await generatePracticeQuiz(analysis);
      setQuizQuestions(questions);
      setView('practice');
    } catch (error) {
      console.error("Failed to generate quiz:", error);
    } finally {
      setLoading(false);
    }
  };

  const toggleSaveCollocation = (col: Collocation) => {
    if (!analysis) return;
    
    const isSaved = savedCollocations.some(s => s.phrase === col.phrase && s.parentWord === analysis.word);
    
    if (isSaved) {
      setSavedCollocations(prev => prev.filter(s => !(s.phrase === col.phrase && s.parentWord === analysis.word)));
    } else {
      const newItem: SavedCollocation = {
        ...col,
        parentWord: analysis.word,
        testType: analysis.testType,
        savedAt: Date.now()
      };
      setSavedCollocations(prev => [newItem, ...prev]);
    }
  };

  const removeSavedItem = (phrase: string, parentWord: string) => {
    setSavedCollocations(prev => prev.filter(s => !(s.phrase === phrase && s.parentWord === parentWord)));
  };

  const isCollocationSaved = (phrase: string) => {
    if (!analysis) return false;
    return savedCollocations.some(s => s.phrase === phrase && s.parentWord === analysis.word);
  };

  // Derived Library Data
  const uniqueParentWords = useMemo(() => {
    const words = new Set(savedCollocations.map(s => s.parentWord));
    return Array.from(words).sort();
  }, [savedCollocations]);

  const filteredLibrary = useMemo(() => {
    return savedCollocations.filter(item => {
      const matchesTest = libTestFilter === 'All' || item.testType === libTestFilter;
      const matchesWord = libWordFilter === 'All' || item.parentWord === libWordFilter;
      return matchesTest && matchesWord;
    });
  }, [savedCollocations, libTestFilter, libWordFilter]);

  const clearFilters = () => {
    setLibTestFilter('All');
    setLibWordFilter('All');
  };

  const isMainPage = !analysis && !loading && view !== 'library';

  return (
    <div className="relative min-h-screen pb-20 overflow-x-hidden">
      {/* Dynamic Background Image */}
      <div 
        className={`fixed inset-0 z-0 transition-opacity duration-1000 ${isMainPage ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{
          backgroundImage: `linear-gradient(to bottom, rgba(248, 250, 252, 0.8), rgba(248, 250, 252, 0.95)), url('https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?q=80&w=2073&auto=format&fit=crop')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          filter: 'blur(2px)'
        }}
      />

      {/* Header */}
      <header className="sticky top-0 z-50 glass-effect border-b border-slate-200 py-4 px-6 mb-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-200 cursor-pointer hover:bg-blue-700 transition-colors" onClick={resetToHome}>
              <BookOpen className="w-6 h-6" />
            </div>
            <div className="cursor-pointer" onClick={resetToHome}>
              <h1 className="text-xl font-bold text-slate-900 leading-tight">ColloMaster</h1>
              <p className="text-xs text-slate-500 font-medium">Academic Collocation Hub</p>
            </div>
          </div>

          <form onSubmit={handleFormSubmit} className="flex-1 max-w-xl w-full flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search a word (e.g., impact, sustainable, logic)..."
                className="w-full pl-10 pr-4 py-2 bg-white/50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>
            <select
              value={testType}
              onChange={(e) => setTestType(e.target.value as TestType)}
              className="bg-white/50 border border-slate-200 px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 outline-none focus:ring-2 focus:ring-blue-500"
            >
              {Object.values(TestType).map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <button
              disabled={loading}
              className="px-6 py-2 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 disabled:bg-blue-300 transition-colors shadow-md shadow-blue-100"
            >
              {loading ? 'Analyzing...' : 'Search'}
            </button>
          </form>

          <div className="flex items-center gap-2 shrink-0">
            <button 
              onClick={resetToHome}
              className={`p-2 rounded-xl border transition-all ${isMainPage ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200'}`}
              title="Back to Home"
            >
              <Home className="w-6 h-6" />
            </button>
            
            <button 
              onClick={() => setView('library')}
              className={`relative p-2 rounded-xl border transition-all ${view === 'library' ? 'bg-blue-600 border-blue-600 text-white shadow-md' : 'bg-white border-slate-200 text-slate-600 hover:border-blue-200'}`}
              title="My Library"
            >
              <Library className="w-6 h-6" />
              {savedCollocations.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border-2 border-white">
                  {savedCollocations.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="relative z-10 max-w-7xl mx-auto px-6">
        {view === 'library' ? (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
              <div>
                <h2 className="text-3xl font-black text-slate-900">My Study Library</h2>
                <p className="text-slate-500 font-medium">Your collection of saved academic collocations</p>
              </div>
              <button 
                onClick={() => setView('learn')}
                className="text-sm font-bold text-blue-600 hover:underline flex items-center gap-1 self-start md:self-auto"
              >
                Back to Learning
              </button>
            </div>

            {savedCollocations.length === 0 ? (
              <div className="text-center py-20 bg-white/80 backdrop-blur-sm rounded-3xl border-2 border-dashed border-slate-200">
                <Bookmark className="w-16 h-16 text-slate-200 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-slate-400">Your library is empty</h3>
                <p className="text-slate-400 max-w-xs mx-auto mt-2">Save phrases while studying to see them here for quick review.</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Filter Bar */}
                <div className="flex flex-wrap items-center gap-3 p-4 bg-white/80 backdrop-blur-sm rounded-2xl border border-slate-200 shadow-sm">
                  <div className="flex items-center gap-2 text-slate-500 mr-2">
                    <Filter className="w-4 h-4" />
                    <span className="text-xs font-bold uppercase tracking-wider">Filters</span>
                  </div>
                  
                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 ml-1">Test Type</label>
                    <select
                      value={libTestFilter}
                      onChange={(e) => setLibTestFilter(e.target.value as TestType | 'All')}
                      className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none"
                    >
                      <option value="All">All Tests</option>
                      {Object.values(TestType).map(type => (
                        <option key={type} value={type}>{type}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex flex-col">
                    <label className="text-[10px] font-bold text-slate-400 uppercase mb-1 ml-1">Parent Word</label>
                    <select
                      value={libWordFilter}
                      onChange={(e) => setLibWordFilter(e.target.value)}
                      className="bg-slate-50 border border-slate-100 px-3 py-1.5 rounded-lg text-sm font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:outline-none min-w-[120px]"
                    >
                      <option value="All">All Words</option>
                      {uniqueParentWords.map(word => (
                        <option key={word} value={word}>{word}</option>
                      ))}
                    </select>
                  </div>

                  {(libTestFilter !== 'All' || libWordFilter !== 'All') && (
                    <button 
                      onClick={clearFilters}
                      className="mt-4 md:mt-0 ml-auto flex items-center gap-1 px-3 py-1.5 text-xs font-bold text-rose-500 bg-rose-50 rounded-lg hover:bg-rose-100 transition-colors"
                    >
                      <X className="w-3 h-3" /> Clear Filters
                    </button>
                  )}
                </div>

                {filteredLibrary.length === 0 ? (
                  <div className="text-center py-20 bg-slate-50/50 backdrop-blur-sm rounded-3xl border border-slate-100">
                    <Search className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-400">No matching collocations</h3>
                    <p className="text-slate-400 text-sm mt-1">Try changing your filters to find what you're looking for.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredLibrary.map((item, idx) => {
                      const libUid = `lib-${item.parentWord}-${item.phrase}`;
                      return (
                        <div key={idx} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all animate-in fade-in zoom-in duration-300">
                          <div className="flex justify-between items-start mb-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="text-[10px] font-bold bg-blue-50 text-blue-600 px-2 py-0.5 rounded uppercase">
                                  {item.parentWord}
                                </span>
                                <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded uppercase">
                                  {item.testType}
                                </span>
                              </div>
                              <h4 className="text-xl font-black text-slate-900 leading-tight">{item.phrase}</h4>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handlePronounce(item.phrase)}
                                className={`p-2 rounded-lg transition-colors ${playingAudio === item.phrase ? 'bg-blue-100 text-blue-600' : 'bg-slate-50 text-slate-400 hover:bg-blue-50'}`}
                                title="Listen"
                              >
                                {playingAudio === item.phrase ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                              </button>
                              <button 
                                onClick={() => handleCopy(item.phrase, libUid)}
                                className={`p-2 rounded-lg transition-all ${copiedId === libUid ? 'bg-emerald-100 text-emerald-600 scale-110' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                title="Copy to clipboard"
                              >
                                {copiedId === libUid ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                              </button>
                              <button 
                                onClick={() => removeSavedItem(item.phrase, item.parentWord)}
                                className="p-2 bg-slate-50 text-slate-400 hover:bg-red-50 hover:text-red-500 rounded-lg transition-colors"
                                title="Remove"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                          <p className="text-sm text-slate-600 mb-4 italic leading-relaxed">"{item.definition}"</p>
                          <div className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-1">Example</p>
                            <p className="text-sm text-slate-700 leading-relaxed">{item.example}</p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        ) : (
          <>
            {isMainPage && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
                <div className="p-8 bg-white/90 backdrop-blur-sm rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 mb-6">
                    <GraduationCap className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Master Exam Vocabulary</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Unlock the natural phrasing used by native speakers and high-scoring test takers in academic writing.
                  </p>
                </div>
                <div className="p-8 bg-white/90 backdrop-blur-sm rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 mb-6">
                    <Layout className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Interactive Visualization</h3>
                  <p className="text-slate-600 leading-relaxed">
                    See how words connect through our dynamic collocation network maps powered by AI.
                  </p>
                </div>
                <div className="p-8 bg-white/90 backdrop-blur-sm rounded-3xl border border-slate-100 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300">
                  <div className="w-12 h-12 bg-amber-50 rounded-2xl flex items-center justify-center text-amber-600 mb-6">
                    <Zap className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-bold mb-3">Practice with AI</h3>
                  <p className="text-slate-600 leading-relaxed">
                    Generate custom quizzes instantly based on the words you're learning to reinforce your memory.
                  </p>
                </div>
              </div>
            )}

            {loading && (
              <div className="flex flex-col items-center justify-center py-20 text-slate-500">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
                <p className="font-medium text-slate-900 drop-shadow-sm">AI is crafting your personal collocation guide...</p>
              </div>
            )}

            {analysis && !loading && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-700">
                {/* Nav Switcher */}
                <div className="flex justify-center mb-8">
                  <div className="bg-slate-200/50 backdrop-blur-md p-1 rounded-2xl flex gap-1">
                    <button
                      onClick={() => setView('learn')}
                      className={`px-8 py-2 rounded-xl text-sm font-bold transition-all ${view === 'learn' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Learn
                    </button>
                    <button
                      onClick={startPractice}
                      className={`px-8 py-2 rounded-xl text-sm font-bold transition-all ${view === 'practice' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      Practice
                    </button>
                  </div>
                </div>

                {view === 'learn' ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - List */}
                    <div className="lg:col-span-1 space-y-4 max-h-[850px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-slate-200">
                      <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm">
                        <h2 className="text-3xl font-extrabold text-slate-900 mb-2 capitalize">{analysis.word}</h2>
                        <div className="inline-flex items-center px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-xs font-bold uppercase tracking-wider mb-4">
                          {analysis.testType} Focus
                        </div>
                        <p className="text-slate-600 text-sm leading-relaxed border-t border-slate-100 pt-4">
                          <Info className="w-4 h-4 inline-block mr-1 mb-1 text-blue-500" />
                          {analysis.usageAdvice}
                        </p>
                      </div>

                      {analysis.collocations.map((col, idx) => {
                        const learnUid = `learn-${idx}-${col.phrase}`;
                        return (
                          <div key={idx} className="p-5 bg-white rounded-2xl border border-slate-200 hover:border-blue-200 transition-all group shadow-sm">
                            <div className="flex justify-between items-start mb-2">
                              <div className="flex items-center gap-2">
                                <h4 className="font-bold text-slate-800 text-lg group-hover:text-blue-600 transition-colors leading-snug">{col.phrase}</h4>
                                <div className="flex items-center gap-1">
                                  <button 
                                    onClick={() => handlePronounce(col.phrase)}
                                    className={`p-1.5 rounded-full transition-colors ${playingAudio === col.phrase ? 'bg-blue-100 text-blue-600' : 'bg-slate-50 text-slate-400 hover:bg-blue-50 hover:text-blue-500'}`}
                                    title="Listen to pronunciation"
                                  >
                                    {playingAudio === col.phrase ? <Loader2 className="w-4 h-4 animate-spin" /> : <Volume2 className="w-4 h-4" />}
                                  </button>
                                  <button 
                                    onClick={() => handleCopy(col.phrase, learnUid)}
                                    className={`p-1.5 rounded-full transition-all ${copiedId === learnUid ? 'bg-emerald-100 text-emerald-600 scale-110' : 'bg-slate-50 text-slate-400 hover:bg-slate-100'}`}
                                    title="Copy to clipboard"
                                  >
                                    {copiedId === learnUid ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                  </button>
                                  <button 
                                    onClick={() => toggleSaveCollocation(col)}
                                    className={`p-1.5 rounded-full transition-colors ${isCollocationSaved(col.phrase) ? 'bg-amber-100 text-amber-600' : 'bg-slate-50 text-slate-400 hover:bg-amber-50 hover:text-amber-500'}`}
                                    title={isCollocationSaved(col.phrase) ? "Remove from Library" : "Save to Library"}
                                  >
                                    {isCollocationSaved(col.phrase) ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                                  </button>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-1 rounded-md uppercase whitespace-nowrap">
                                {col.type}
                              </span>
                            </div>
                            <p className="text-sm text-slate-600 mb-3 italic">"{col.definition}"</p>
                            <div className="pl-3 border-l-2 border-slate-100">
                              <p className="text-sm text-slate-700 font-medium">Example:</p>
                              <p className="text-sm text-slate-500">{col.example}</p>
                            </div>
                            <div className="mt-3 flex items-start gap-2 text-[11px] font-medium text-blue-500 bg-blue-50/50 p-2 rounded-lg">
                              <HelpCircle className="w-3 h-3 flex-shrink-0 mt-0.5" />
                              <span>{col.context}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Right Column - Visualizer & Suggestions */}
                    <div className="lg:col-span-2 space-y-6">
                      <div className="bg-white p-4 rounded-3xl border border-slate-200 shadow-sm">
                        <div className="flex items-center justify-between mb-4 px-2">
                          <h3 className="font-bold text-slate-700 flex items-center gap-2">
                            <Layout className="w-5 h-5 text-blue-500" />
                            Collocation Network Map
                          </h3>
                          <div className="flex items-center gap-4 text-xs font-bold">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div> Main Word
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className="w-2.5 h-2.5 bg-emerald-500 rounded-full"></div> Collocation
                            </div>
                          </div>
                        </div>
                        <CollocationGraph data={analysis} />
                      </div>

                      {/* Related Words Suggestions */}
                      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
                        <h3 className="font-bold text-slate-700 flex items-center gap-2 mb-4">
                          <Compass className="w-5 h-5 text-emerald-500" />
                          Explore Related Words
                        </h3>
                        <div className="flex flex-wrap gap-2">
                          {analysis.relatedSuggestions.map((suggestion, idx) => (
                            <button
                              key={idx}
                              onClick={() => handleSearch(suggestion)}
                              className="px-4 py-2 bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-200 text-slate-700 hover:text-emerald-700 rounded-xl text-sm font-semibold transition-all shadow-sm"
                            >
                              {suggestion}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="bg-gradient-to-br from-blue-600 to-indigo-700 p-8 rounded-3xl text-white shadow-xl shadow-blue-100">
                        <h3 className="text-xl font-bold mb-3 flex items-center gap-2">
                          <Zap className="w-6 h-6 text-yellow-300" />
                          Ready to test your knowledge?
                        </h3>
                        <p className="opacity-90 mb-6 leading-relaxed">
                          Practice makes permanent. Take a quick AI-generated quiz based on the collocations you just reviewed for the word <span className="font-bold underline italic">"{analysis.word}"</span>.
                        </p>
                        <button
                          onClick={startPractice}
                          className="inline-flex items-center px-8 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-slate-50 transition-colors group"
                        >
                          Start Practice Session <ChevronRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-8">
                    {quizQuestions ? (
                      <Quiz questions={quizQuestions} word={analysis.word} onComplete={() => setView('learn')} />
                    ) : (
                      <div className="text-center py-20 text-slate-500">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4 mx-auto"></div>
                        <p className="font-medium text-slate-900">Preparing your custom practice set...</p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </main>

      {/* Footer Info */}
      {isMainPage && (
        <div className="mt-20 relative z-10 text-center text-slate-500 font-medium text-sm max-w-2xl mx-auto px-6 bg-white/40 backdrop-blur-sm p-4 rounded-2xl border border-white/50">
          <p>ColloMaster uses the power of Gemini Flash 3 to provide real-time, context-aware collocations specifically tailored for IELTS, TOEFL, and GRE exams. Improve your lexical resource score today.</p>
        </div>
      )}
    </div>
  );
};

export default App;
