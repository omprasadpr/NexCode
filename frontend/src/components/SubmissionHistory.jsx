import { useState, useEffect } from 'react';
import axiosClient from '../utils/axiosClient';
import { History, CheckCircle2, XCircle, Code, Clock, Cpu, X, AlertCircle } from 'lucide-react';

const SubmissionHistory = ({ problemId }) => {
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        setLoading(true);
        const response = await axiosClient.get(`/problem/submittedProblem/${problemId}`);
        setSubmissions(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch submission history');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [problemId]);

  const getStatusBadge = (status) => {
    switch (status?.toLowerCase()) {
      case 'accepted':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"><CheckCircle2 className="w-3 h-3" /> Accepted</span>;
      case 'wrong':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-500/15 text-rose-400 border border-rose-500/30"><XCircle className="w-3 h-3" /> Wrong Answer</span>;
      case 'error':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/15 text-amber-400 border border-amber-500/30"><AlertCircle className="w-3 h-3" /> Error</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-800 text-slate-300 border border-slate-700">{status}</span>;
    }
  };

  const formatMemory = (memory) => {
    if (!memory) return '0 kB';
    if (memory < 1024) return `${memory} kB`;
    return `${(memory / 1024).toFixed(2)} MB`;
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
        <span className="loading loading-spinner loading-md text-cyan-400"></span>
        <span className="text-xs font-mono">Fetching submission records...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>{error}</span>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-200 flex items-center gap-2">
          <History className="w-4 h-4 text-cyan-400" /> Submission History ({submissions.length})
        </h3>
      </div>
      
      {submissions.length === 0 ? (
        <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
          <History className="w-8 h-8 text-slate-600 mx-auto" />
          <p className="text-xs text-slate-400">No submissions found for this problem yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-800/80 bg-slate-900/60">
          <table className="w-full text-left text-xs font-sans">
            <thead className="bg-slate-950 text-slate-400 uppercase font-mono text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="py-3 px-4">#</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Language</th>
                <th className="py-3 px-4">Runtime</th>
                <th className="py-3 px-4">Memory</th>
                <th className="py-3 px-4">Testcases</th>
                <th className="py-3 px-4">Submitted</th>
                <th className="py-3 px-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {submissions.map((sub, index) => (
                <tr key={sub._id} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 px-4 font-mono text-slate-500">{index + 1}</td>
                  <td className="py-3 px-4">{getStatusBadge(sub.status)}</td>
                  <td className="py-3 px-4 font-mono font-semibold text-cyan-300">{sub.language}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{sub.runtime}s</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{formatMemory(sub.memory)}</td>
                  <td className="py-3 px-4 font-mono text-slate-300">{sub.testCasesPassed}/{sub.testCasesTotal}</td>
                  <td className="py-3 px-4 text-slate-400">{formatDate(sub.createdAt)}</td>
                  <td className="py-3 px-4 text-right">
                    <button 
                      className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-medium flex items-center gap-1 ml-auto transition-colors cursor-pointer"
                      onClick={() => setSelectedSubmission(sub)}
                    >
                      <Code className="w-3 h-3 text-cyan-400" /> View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Code View Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-4xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-950 border-b border-slate-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <h3 className="font-bold text-sm text-slate-100 flex items-center gap-2">
                  <Code className="w-4 h-4 text-cyan-400" /> Submission Details ({selectedSubmission.language})
                </h3>
                {getStatusBadge(selectedSubmission.status)}
              </div>
              <button 
                onClick={() => setSelectedSubmission(null)}
                className="p-1 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4">
              
              <div className="grid grid-cols-4 gap-3 text-center">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Pass Rate</p>
                  <p className="text-sm font-bold font-mono text-cyan-400">
                    {selectedSubmission.testCasesPassed}/{selectedSubmission.testCasesTotal}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Runtime</p>
                  <p className="text-sm font-bold font-mono text-cyan-400">
                    {selectedSubmission.runtime}s
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Memory</p>
                  <p className="text-sm font-bold font-mono text-cyan-400">
                    {formatMemory(selectedSubmission.memory)}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                  <p className="text-[10px] uppercase font-semibold text-slate-400">Submitted</p>
                  <p className="text-xs font-bold font-mono text-slate-300">
                    {formatDate(selectedSubmission.createdAt)}
                  </p>
                </div>
              </div>

              {selectedSubmission.errorMessage && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono">
                  {selectedSubmission.errorMessage}
                </div>
              )}

              <div className="rounded-xl border border-slate-800 bg-slate-950 p-4 overflow-x-auto">
                <pre className="font-mono text-xs text-slate-200">
                  <code>{selectedSubmission.code}</code>
                </pre>
              </div>

            </div>

          </div>
        </div>
      )}
    </div>
  );
};

export default SubmissionHistory;