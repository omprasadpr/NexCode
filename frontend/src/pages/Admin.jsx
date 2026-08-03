import React from 'react';
import { Plus, Edit, Trash2, Video, ShieldAlert, ArrowRight, Sparkles } from 'lucide-react';
import { NavLink } from 'react-router';
import Navbar from '../components/Navbar';

function Admin() {
  const adminOptions = [
    {
      id: 'create',
      title: 'Create Problem',
      description: 'Add a new coding problem with testcases, initial code, and tags',
      icon: Plus,
      badgeColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
      btnColor: 'from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500',
      route: '/admin/create'
    },
    {
      id: 'delete',
      title: 'Delete Problem',
      description: 'Remove problems from the platform arena safely',
      icon: Trash2,
      badgeColor: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
      btnColor: 'from-rose-500 to-pink-600 hover:from-rose-400 hover:to-pink-500',
      route: '/admin/delete'
    },
    {
      id: 'video',
      title: 'Video Solutions',
      description: 'Upload or remove Cloudinary video editorials for problems',
      icon: Video,
      badgeColor: 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10',
      btnColor: 'from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500',
      route: '/admin/video'
    }
  ];

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans">
      <Navbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 lg:px-8 py-12 space-y-10">
        
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-semibold">
            <ShieldAlert className="w-3.5 h-3.5" /> Administrative Command Center
          </div>
          <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
            Platform Management & Control
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 max-w-lg mx-auto">
            Manage problem statements, test cases, and video editorial assets for NexCode users.
          </p>
        </div>

        {/* Admin Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {adminOptions.map((option) => {
            const IconComponent = option.icon;
            return (
              <div
                key={option.id}
                className="glass-panel-interactive p-6 rounded-2xl flex flex-col justify-between space-y-6 group"
              >
                <div className="space-y-4">
                  <div className={`p-3.5 rounded-2xl border ${option.badgeColor} w-fit shadow-lg`}>
                    <IconComponent className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-lg font-bold text-white group-hover:text-cyan-300 transition-colors">
                      {option.title}
                    </h2>
                    <p className="text-xs text-slate-400 leading-relaxed">
                      {option.description}
                    </p>
                  </div>
                </div>

                <NavLink 
                  to={option.route}
                  className={`w-full py-2.5 px-4 rounded-xl bg-gradient-to-r ${option.btnColor} text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer`}
                >
                  {option.title} <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                </NavLink>
              </div>
            );
          })}
        </div>

      </main>
    </div>
  );
}

export default Admin;