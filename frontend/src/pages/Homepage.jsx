import { useEffect, useState } from 'react';
import { NavLink } from 'react-router';
import { useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import Navbar from '../components/Navbar';
import { Search, CheckCircle2, Trophy, Code2, Sparkles, Filter, ArrowUpRight, Flame, Layers } from 'lucide-react';

function Homepage() {
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all' 
  });

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);
      } catch (error) {
        console.error('Error fetching problems:', error);
      } finally {
        setLoading(false);
      }
    };

    const fetchSolvedProblems = async () => {
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      }
    };

    fetchProblems();
    if (user) fetchSolvedProblems();
  }, [user]);

  const filteredProblems = problems.filter(problem => {
    const searchMatch = problem.title.toLowerCase().includes(searchQuery.toLowerCase());
    const difficultyMatch = filters.difficulty === 'all' || problem.difficulty === filters.difficulty;
    const tagMatch = filters.tag === 'all' || problem.tags === filters.tag;
    const statusMatch = filters.status === 'all' || 
                      (filters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id));
    return searchMatch && difficultyMatch && tagMatch && statusMatch;
  });

  const solvedCount = solvedProblems.length;
  const totalCount = problems.length;
  const progressPercent = totalCount > 0 ? Math.round((solvedCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans">
      {/* Navigation */}
      <Navbar />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 lg:px-8 py-8 space-y-8">
        
        {/* Hero & Stats Dashboard Header */}
        <div className="relative rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-950 border border-slate-800/90 overflow-hidden shadow-2xl">
          {/* Ambient Glows inside Banner */}
          <div className="absolute top-0 right-0 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
            
            <div className="lg:col-span-2 space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" /> Next-Gen Problem Solving Platform
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                Sharpen Your <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 bg-clip-text text-transparent">Algorithm Skills</span>
              </h1>
              <p className="text-sm text-slate-400 max-w-xl">
                Explore a curated list of coding challenges, execute real-time code solutions, receive instant AI debugging hints, and track your submission history.
              </p>
            </div>

            {/* User Stats Card */}
            <div className="glass-panel p-5 rounded-2xl space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-400" />
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-300">Your Progress</span>
                </div>
                <span className="text-xs font-mono font-bold text-cyan-400">{progressPercent}% Solved</span>
              </div>

              <div className="w-full bg-slate-950 rounded-full h-2.5 overflow-hidden border border-slate-800 p-0.5">
                <div 
                  className="bg-gradient-to-r from-cyan-500 to-blue-500 h-full rounded-full transition-all duration-500 shadow-[0_0_12px_rgba(6,182,212,0.6)]"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-center pt-1">
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Solved</p>
                  <p className="text-lg font-black text-emerald-400 font-mono">{solvedCount}</p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Total Problems</p>
                  <p className="text-lg font-black text-cyan-400 font-mono">{totalCount}</p>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="glass-panel p-4 rounded-2xl space-y-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search problem title..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-slate-950/80 border border-slate-800 focus:border-cyan-500/80 rounded-xl text-sm text-slate-200 placeholder-slate-500 outline-none transition-all focus:ring-2 focus:ring-cyan-500/20"
              />
            </div>

            {/* Filters Group */}
            <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center">
              
              {/* Status Filter */}
              <div className="flex items-center bg-slate-950/80 p-1 rounded-xl border border-slate-800">
                <button
                  onClick={() => setFilters({ ...filters, status: 'all' })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                    filters.status === 'all'
                      ? 'bg-slate-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  All
                </button>
                <button
                  onClick={() => setFilters({ ...filters, status: 'solved' })}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1 ${
                    filters.status === 'solved'
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" /> Solved
                </button>
              </div>

              {/* Difficulty Dropdown */}
              <select 
                className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 outline-none focus:border-cyan-500 cursor-pointer"
                value={filters.difficulty}
                onChange={(e) => setFilters({...filters, difficulty: e.target.value})}
              >
                <option value="all">All Difficulties</option>
                <option value="easy">Easy</option>
                <option value="medium">Medium</option>
                <option value="hard">Hard</option>
              </select>

              {/* Tag Dropdown */}
              <select 
                className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-2 text-xs font-medium text-slate-200 outline-none focus:border-cyan-500 cursor-pointer"
                value={filters.tag}
                onChange={(e) => setFilters({...filters, tag: e.target.value})}
              >
                <option value="all">All Topics</option>
                <option value="array">Array</option>
                <option value="linkedList">Linked List</option>
                <option value="graph">Graph</option>
                <option value="dp">Dynamic Programming</option>
              </select>

            </div>

          </div>
        </div>

        {/* Problems Grid / List */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <span className="loading loading-spinner loading-lg text-cyan-400"></span>
            <p className="text-xs font-mono text-slate-400">Loading problem arena...</p>
          </div>
        ) : filteredProblems.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
            <Layers className="w-10 h-10 text-slate-600 mx-auto" />
            <h3 className="text-lg font-bold text-slate-200">No problems found</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto">
              Try adjusting your search criteria or filters to discover available challenges.
            </p>
            <button
              onClick={() => { setSearchQuery(''); setFilters({ difficulty: 'all', tag: 'all', status: 'all' }); }}
              className="mt-2 px-4 py-2 rounded-xl bg-slate-800 text-xs font-semibold text-cyan-400 hover:bg-slate-700 transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3.5">
            {filteredProblems.map((problem, idx) => {
              const isSolved = solvedProblems.some(sp => sp._id === problem._id);

              return (
                <div 
                  key={problem._id} 
                  className="glass-panel-interactive p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                >
                  <div className="flex items-start sm:items-center gap-4">
                    
                    {/* Status Badge Icon */}
                    <div className="mt-0.5 sm:mt-0">
                      {isSolved ? (
                        <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
                          <CheckCircle2 className="w-5 h-5" />
                        </div>
                      ) : (
                        <div className="p-2 rounded-xl bg-slate-800/80 border border-slate-700/60 text-slate-500 group-hover:text-cyan-400 group-hover:border-cyan-500/30 transition-colors">
                          <Code2 className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    {/* Problem Info */}
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <NavLink 
                          to={`/problem/${problem._id}`} 
                          className="font-bold text-base text-slate-100 group-hover:text-cyan-300 transition-colors flex items-center gap-1.5"
                        >
                          {problem.title}
                          <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-all text-cyan-400 -translate-x-1 group-hover:translate-x-0" />
                        </NavLink>

                        {isSolved && (
                          <span className="text-[10px] px-2 py-0.5 rounded-md font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                            Solved
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-wrap text-xs">
                        <span className={`px-2.5 py-0.5 rounded-full font-bold uppercase tracking-wider text-[10px] ${getDifficultyStyle(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>

                        {problem.tags && (
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800/90 text-cyan-300 border border-slate-700/60">
                            {problem.tags}
                          </span>
                        )}
                      </div>
                    </div>

                  </div>

                  {/* Right Action */}
                  <NavLink
                    to={`/problem/${problem._id}`}
                    className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-cyan-500 text-slate-300 hover:text-slate-950 font-semibold text-xs border border-slate-700/80 hover:border-cyan-400 transition-all flex items-center justify-center gap-1.5 shadow-sm group-hover:shadow-[0_0_15px_rgba(6,182,212,0.3)]"
                  >
                    Solve Problem
                  </NavLink>

                </div>
              );
            })}
          </div>
        )}

      </main>
    </div>
  );
}

const getDifficultyStyle = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy':
      return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-[0_0_10px_rgba(16,185,129,0.15)]';
    case 'medium':
      return 'bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.15)]';
    case 'hard':
      return 'bg-rose-500/10 text-rose-400 border border-rose-500/30 shadow-[0_0_10px_rgba(244,63,94,0.15)]';
    default:
      return 'bg-slate-800 text-slate-300 border border-slate-700';
  }
};

export default Homepage;