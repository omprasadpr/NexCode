import { useEffect, useState } from 'react';
import axiosClient from '../utils/axiosClient';
import Navbar from './Navbar';
import { NavLink } from 'react-router';
import { Trash2, ArrowLeft, ShieldAlert, Layers } from 'lucide-react';

const AdminDelete = () => {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        setLoading(true);
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);
      } catch (err) {
        setError('Failed to fetch problems');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchProblems();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this problem?')) return;
    
    try {
      await axiosClient.delete(`/problem/delete/${id}`);
      setProblems(problems.filter(problem => problem._id !== id));
    } catch (err) {
      setError('Failed to delete problem');
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0b0f17] flex flex-col">
        <Navbar />
        <div className="flex-1 flex flex-col justify-center items-center text-slate-400 gap-3">
          <span className="loading loading-spinner loading-lg text-cyan-400"></span>
          <span className="text-xs font-mono">Loading problem repository...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <NavLink 
            to="/admin" 
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-white transition-all flex items-center gap-1.5 text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Admin Console
          </NavLink>
          <span className="text-xs font-mono text-slate-400">{problems.length} Problems Registered</span>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Trash2 className="w-6 h-6 text-rose-400" /> Delete Problems
          </h1>
          <p className="text-xs text-slate-400">Permanently remove problems from the arena database.</p>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs">
            {error}
          </div>
        )}

        <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/70 backdrop-blur-xl">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3.5 px-4 w-12">#</th>
                <th className="py-3.5 px-4">Title</th>
                <th className="py-3.5 px-4">Difficulty</th>
                <th className="py-3.5 px-4">Tags</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {problems.map((problem, index) => (
                <tr key={problem._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono text-slate-500">{index + 1}</td>
                  <td className="py-3.5 px-4 font-bold text-slate-200">{problem.title}</td>
                  <td className="py-3.5 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase ${getDifficultyBadgeStyle(problem.difficulty)}`}>
                      {problem.difficulty}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-slate-800 text-cyan-300 border border-slate-700/60 font-mono">
                      {problem.tags}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <button 
                      onClick={() => handleDelete(problem._id)}
                      className="px-3 py-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-slate-950 border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1 ml-auto cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </main>
    </div>
  );
};

const getDifficultyBadgeStyle = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30';
    case 'medium': return 'bg-amber-500/15 text-amber-400 border border-amber-500/30';
    case 'hard': return 'bg-rose-500/15 text-rose-400 border border-rose-500/30';
    default: return 'bg-slate-800 text-slate-300';
  }
};

export default AdminDelete;