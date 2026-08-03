import { useState, useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import Editor from '@monaco-editor/react';
import { useParams, NavLink } from 'react-router';
import axiosClient from "../utils/axiosClient";
import SubmissionHistory from "../components/SubmissionHistory";
import ChatAi from '../components/ChatAi';
import Editorial from '../components/Editorial';
import { 
  ArrowLeft, FileText, Video, Code, History, Bot, Play, Send, 
  Terminal, CheckCircle2, XCircle, Clock, Cpu, Sparkles, Layers 
} from 'lucide-react';

const langMap = {
  cpp: 'C++',
  java: 'Java',
  javascript: 'JavaScript'
};

const ProblemPage = () => {
  const [problem, setProblem] = useState(null);
  const [selectedLanguage, setSelectedLanguage] = useState('javascript');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [runResult, setRunResult] = useState(null);
  const [submitResult, setSubmitResult] = useState(null);
  const [activeLeftTab, setActiveLeftTab] = useState('description');
  const [activeRightTab, setActiveRightTab] = useState('code');
  const editorRef = useRef(null);
  let { problemId } = useParams();

  const { handleSubmit } = useForm();

  useEffect(() => {
    const fetchProblem = async () => {
      setLoading(true);
      try {
        const response = await axiosClient.get(`/problem/problemById/${problemId}`);
        const initialCode = response.data.startCode.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || '';
        setProblem(response.data);
        setCode(initialCode);
        setLoading(false);
      } catch (error) {
        console.error('Error fetching problem:', error);
        setLoading(false);
      }
    };

    fetchProblem();
  }, [problemId]);

  useEffect(() => {
    if (problem) {
      const initialCode = problem.startCode.find(sc => sc.language === langMap[selectedLanguage])?.initialCode || '';
      setCode(initialCode);
    }
  }, [selectedLanguage, problem]);

  const handleEditorChange = (value) => {
    setCode(value || '');
  };

  const handleEditorDidMount = (editor) => {
    editorRef.current = editor;
  };

  const handleLanguageChange = (language) => {
    setSelectedLanguage(language);
  };

  const handleRun = async () => {
    setLoading(true);
    setRunResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/run/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setRunResult(response.data);
      setLoading(false);
      setActiveRightTab('testcase');
    } catch (error) {
      console.error('Error running code:', error);
      setRunResult({
        success: false,
        error: 'Internal server error'
      });
      setLoading(false);
      setActiveRightTab('testcase');
    }
  };

  const handleSubmitCode = async () => {
    setLoading(true);
    setSubmitResult(null);
    
    try {
      const response = await axiosClient.post(`/submission/submit/${problemId}`, {
        code,
        language: selectedLanguage
      });

      setSubmitResult(response.data);
      setLoading(false);
      setActiveRightTab('result');
    } catch (error) {
      console.error('Error submitting code:', error);
      setSubmitResult(null);
      setLoading(false);
      setActiveRightTab('result');
    }
  };

  const getLanguageForMonaco = (lang) => {
    switch (lang) {
      case 'javascript': return 'javascript';
      case 'java': return 'java';
      case 'cpp': return 'cpp';
      default: return 'javascript';
    }
  };

  if (loading && !problem) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#0b0f17] text-slate-100 gap-3">
        <span className="loading loading-spinner loading-lg text-cyan-400"></span>
        <p className="text-xs font-mono text-slate-400">Loading IDE Workspace...</p>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-[#0b0f17] text-slate-100 font-sans overflow-hidden">
      
      {/* Top Workspace Header Bar */}
      <header className="h-14 bg-slate-950 border-b border-slate-800/80 px-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-4">
          <NavLink 
            to="/" 
            className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-cyan-500/50 text-slate-400 hover:text-white transition-all flex items-center gap-1.5 text-xs font-medium"
          >
            <ArrowLeft className="w-4 h-4" /> Problems
          </NavLink>

          {problem && (
            <div className="flex items-center gap-3">
              <span className="font-bold text-sm text-slate-100">{problem.title}</span>
              <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${getDifficultyBadgeStyle(problem.difficulty)}`}>
                {problem.difficulty}
              </span>
            </div>
          )}
        </div>

        {/* Header Action Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleRun}
            disabled={loading}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700/80 text-xs font-semibold flex items-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
          >
            <Play className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" /> Run
          </button>
          <button
            onClick={handleSubmitCode}
            disabled={loading}
            className="px-4 py-1.5 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.3)] transition-all disabled:opacity-50 cursor-pointer"
          >
            {loading ? <span className="loading loading-spinner loading-xs"></span> : <Send className="w-3.5 h-3.5" />} Submit
          </button>
        </div>
      </header>

      {/* Main Split Panels */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Left Panel */}
        <div className="w-1/2 flex flex-col border-r border-slate-800/80 bg-slate-950/40">
          
          {/* Left Panel Tabs */}
          <div className="flex border-b border-slate-800/80 bg-slate-950/80 px-2 shrink-0 overflow-x-auto">
            {[
              { id: 'description', label: 'Description', icon: FileText },
              { id: 'editorial', label: 'Editorial', icon: Video },
              { id: 'solutions', label: 'Solutions', icon: Code },
              { id: 'submissions', label: 'Submissions', icon: History },
              { id: 'chatAI', label: 'AI Assistant', icon: Bot },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeLeftTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveLeftTab(tab.id)}
                  className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Left Panel Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {problem && (
              <>
                {activeLeftTab === 'description' && (
                  <div className="space-y-6">
                    <div className="space-y-2 border-b border-slate-800/80 pb-4">
                      <h1 className="text-xl font-extrabold text-white">{problem.title}</h1>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold uppercase ${getDifficultyBadgeStyle(problem.difficulty)}`}>
                          {problem.difficulty}
                        </span>
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-800 text-cyan-300 font-mono border border-slate-700/60">
                          {problem.tags}
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-slate-300 leading-relaxed whitespace-pre-wrap font-sans">
                      {problem.description}
                    </div>

                    <div className="space-y-4 pt-2">
                      <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-cyan-400" /> Examples
                      </h3>
                      <div className="space-y-3">
                        {problem.visibleTestCases?.map((example, index) => (
                          <div key={index} className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2 text-xs">
                            <span className="font-bold text-cyan-400 block">Example {index + 1}:</span>
                            <div className="font-mono space-y-1 text-slate-300">
                              <div><span className="text-slate-500">Input:</span> {example.input}</div>
                              <div><span className="text-slate-500">Output:</span> {example.output}</div>
                              {example.explanation && (
                                <div className="text-slate-400 pt-1 border-t border-slate-800/60">
                                  <span className="text-slate-500 font-sans">Explanation:</span> {example.explanation}
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {activeLeftTab === 'editorial' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Video className="w-5 h-5 text-cyan-400" /> Video Editorial
                    </h2>
                    <Editorial 
                      secureUrl={problem.secureUrl} 
                      thumbnailUrl={problem.thumbnailUrl} 
                      duration={problem.duration}
                    />
                  </div>
                )}

                {activeLeftTab === 'solutions' && (
                  <div className="space-y-4">
                    <h2 className="text-lg font-bold text-white flex items-center gap-2">
                      <Code className="w-5 h-5 text-cyan-400" /> Official Solutions
                    </h2>
                    <div className="space-y-4">
                      {problem.referenceSolution?.map((solution, index) => (
                        <div key={index} className="rounded-xl border border-slate-800 bg-slate-900/80 overflow-hidden">
                          <div className="px-4 py-2 bg-slate-950 border-b border-slate-800 text-xs font-semibold text-cyan-400 font-mono">
                            {problem.title} — {solution?.language}
                          </div>
                          <pre className="p-4 bg-slate-950/60 font-mono text-xs text-slate-200 overflow-x-auto">
                            <code>{solution?.completeCode}</code>
                          </pre>
                        </div>
                      )) || <p className="text-xs text-slate-400">Official solutions will be unlocked after submission.</p>}
                    </div>
                  </div>
                )}

                {activeLeftTab === 'submissions' && (
                  <div>
                    <SubmissionHistory problemId={problemId} />
                  </div>
                )}

                {activeLeftTab === 'chatAI' && (
                  <div>
                    <ChatAi problem={problem} />
                  </div>
                )}
              </>
            )}
          </div>

        </div>

        {/* Right Panel */}
        <div className="w-1/2 flex flex-col bg-slate-950">
          
          {/* Right Panel Tabs & Language Selector */}
          <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-950 px-2 shrink-0">
            <div className="flex">
              {[
                { id: 'code', label: 'Code', icon: Code },
                { id: 'testcase', label: 'Console Output', icon: Terminal },
                { id: 'result', label: 'Submission Result', icon: CheckCircle2 },
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeRightTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveRightTab(tab.id)}
                    className={`flex items-center gap-2 px-3.5 py-2.5 text-xs font-semibold border-b-2 transition-all cursor-pointer ${
                      isActive
                        ? 'border-cyan-400 text-cyan-400 bg-cyan-500/5'
                        : 'border-transparent text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Language Selector */}
            <div className="flex items-center gap-1 p-1 bg-slate-900 rounded-lg border border-slate-800">
              {['javascript', 'java', 'cpp'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => handleLanguageChange(lang)}
                  className={`px-2.5 py-1 rounded text-[11px] font-mono font-semibold transition-all cursor-pointer ${
                    selectedLanguage === lang
                      ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lang === 'cpp' ? 'C++' : lang === 'javascript' ? 'JS' : 'Java'}
                </button>
              ))}
            </div>
          </div>

          {/* Right Content */}
          <div className="flex-1 flex flex-col overflow-hidden">
            {activeRightTab === 'code' && (
              <div className="flex-1 relative">
                <Editor
                  height="100%"
                  language={getLanguageForMonaco(selectedLanguage)}
                  value={code}
                  onChange={handleEditorChange}
                  onMount={handleEditorDidMount}
                  theme="vs-dark"
                  options={{
                    fontSize: 14,
                    fontFamily: 'Fira Code, monospace',
                    minimap: { enabled: false },
                    scrollBeyondLastLine: false,
                    automaticLayout: true,
                    tabSize: 2,
                    insertSpaces: true,
                    wordWrap: 'on',
                    lineNumbers: 'on',
                    lineDecorationsWidth: 10,
                    lineNumbersMinChars: 3,
                    renderLineHighlight: 'line',
                    readOnly: false,
                    cursorStyle: 'line',
                  }}
                />
              </div>
            )}

            {activeRightTab === 'testcase' && (
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-cyan-400" /> Execution Results
                </h3>

                {runResult ? (
                  <div className={`p-4 rounded-xl border ${
                    runResult.success ? 'bg-emerald-500/10 border-emerald-500/30' : 'bg-rose-500/10 border-rose-500/30'
                  }`}>
                    {runResult.success ? (
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <h4 className="font-extrabold text-emerald-400 flex items-center gap-2 text-base">
                            <CheckCircle2 className="w-5 h-5" /> All Testcases Passed
                          </h4>
                          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
                            <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {runResult.runtime} sec</span>
                            <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5" /> {runResult.memory} KB</span>
                          </div>
                        </div>

                        <div className="space-y-2">
                          {runResult.testCases?.map((tc, i) => (
                            <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs space-y-1 text-slate-300">
                              <div><span className="text-slate-500">Input:</span> {tc.stdin}</div>
                              <div><span className="text-slate-500">Expected:</span> {tc.expected_output}</div>
                              <div><span className="text-slate-500">Output:</span> {tc.stdout}</div>
                              <div className="text-emerald-400 font-bold pt-0.5">✓ Passed</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <h4 className="font-extrabold text-rose-400 flex items-center gap-2 text-base">
                          <XCircle className="w-5 h-5" /> Test Case Execution Failed
                        </h4>
                        <div className="space-y-2">
                          {runResult.testCases?.map((tc, i) => (
                            <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 font-mono text-xs space-y-1 text-slate-300">
                              <div><span className="text-slate-500">Input:</span> {tc.stdin}</div>
                              <div><span className="text-slate-500">Expected:</span> {tc.expected_output}</div>
                              <div><span className="text-slate-500">Output:</span> {tc.stdout}</div>
                              <div className={tc.status_id === 3 ? 'text-emerald-400 font-bold' : 'text-rose-400 font-bold'}>
                                {tc.status_id === 3 ? '✓ Passed' : '✗ Failed'}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
                    <Terminal className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400">Click "Run" to test your code against sample testcases.</p>
                  </div>
                )}
              </div>
            )}

            {activeRightTab === 'result' && (
              <div className="flex-1 p-6 overflow-y-auto space-y-4">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" /> Evaluation Summary
                </h3>

                {submitResult ? (
                  <div className={`p-6 rounded-2xl border ${
                    submitResult.accepted 
                      ? 'bg-emerald-500/10 border-emerald-500/30' 
                      : 'bg-rose-500/10 border-rose-500/30'
                  } space-y-4`}>
                    <div className="flex items-center justify-between">
                      <h4 className={`text-xl font-black flex items-center gap-2 ${
                        submitResult.accepted ? 'text-emerald-400' : 'text-rose-400'
                      }`}>
                        {submitResult.accepted ? (
                          <>
                            <CheckCircle2 className="w-6 h-6" /> Accepted
                          </>
                        ) : (
                          <>
                            <XCircle className="w-6 h-6" /> {submitResult.error || 'Submission Failed'}
                          </>
                        )}
                      </h4>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                        <p className="text-[10px] uppercase font-semibold text-slate-400">Pass Rate</p>
                        <p className="text-base font-bold font-mono text-cyan-400">
                          {submitResult.passedTestCases}/{submitResult.totalTestCases}
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                        <p className="text-[10px] uppercase font-semibold text-slate-400">Runtime</p>
                        <p className="text-base font-bold font-mono text-cyan-400">
                          {submitResult.runtime}s
                        </p>
                      </div>
                      <div className="p-3 rounded-xl bg-slate-950/80 border border-slate-800">
                        <p className="text-[10px] uppercase font-semibold text-slate-400">Memory</p>
                        <p className="text-base font-bold font-mono text-cyan-400">
                          {submitResult.memory}KB
                        </p>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="p-8 text-center border border-dashed border-slate-800 rounded-xl space-y-2">
                    <CheckCircle2 className="w-8 h-8 text-slate-600 mx-auto" />
                    <p className="text-xs text-slate-400">Click "Submit" to send your solution for official evaluation.</p>
                  </div>
                )}
              </div>
            )}
          </div>

        </div>

      </div>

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

export default ProblemPage;