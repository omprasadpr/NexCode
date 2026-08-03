import { NavLink } from 'react-router';
import { useDispatch, useSelector } from 'react-redux';
import { logoutUser } from '../authSlice';
import { Code2, LogOut, ShieldAlert, User, Sparkles } from 'lucide-react';

function Navbar() {
  const dispatch = useDispatch();
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logoutUser());
  };

  return (
    <nav className="sticky top-0 z-50 bg-slate-950/80 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo */}
        <NavLink to="/" className="flex items-center gap-2.5 group">
          <div className="p-2 rounded-xl bg-gradient-to-tr from-cyan-500/20 to-blue-600/20 border border-cyan-500/30 group-hover:border-cyan-400 group-hover:shadow-[0_0_20px_rgba(6,182,212,0.3)] transition-all">
            <Code2 className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold bg-gradient-to-r from-white via-slate-200 to-cyan-400 bg-clip-text text-transparent tracking-tight">
              NexCode
            </span>
            <span className="text-[10px] text-cyan-400/80 font-mono font-medium -mt-1 tracking-wider uppercase flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5" /> IDE & Arena
            </span>
          </div>
        </NavLink>

        {/* Right Action Items */}
        <div className="flex items-center gap-3">
          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              {user?.role === 'admin' && (
                <NavLink
                  to="/admin"
                  className="hidden md:flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/30 hover:bg-amber-500/20 transition-all"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Admin Dashboard
                </NavLink>
              )}

              {/* User Dropdown */}
              <div className="dropdown dropdown-end">
                <div
                  tabIndex={0}
                  role="button"
                  className="btn btn-ghost btn-circle avatar border border-slate-700/60 hover:border-cyan-500/50 hover:bg-slate-800/60"
                >
                  <div className="w-9 rounded-full bg-slate-800 text-cyan-400 flex items-center justify-center font-bold text-sm">
                    {user?.firstName ? user.firstName.charAt(0).toUpperCase() : <User className="w-4 h-4" />}
                  </div>
                </div>

                <ul
                  tabIndex={0}
                  className="dropdown-content z-[1] menu p-2 shadow-2xl bg-slate-900 border border-slate-800 rounded-xl w-56 mt-2 text-slate-200 space-y-1"
                >
                  <li className="px-3 py-2 border-b border-slate-800/80">
                    <p className="text-xs text-slate-400 font-medium p-0">Signed in as</p>
                    <p className="text-sm font-semibold text-slate-100 truncate p-0">
                      {user?.firstName} {user?.lastName}
                    </p>
                    <p className="text-[11px] text-cyan-400/90 font-mono truncate p-0 mt-0.5">
                      {user?.emailId}
                    </p>
                  </li>

                  {user?.role === 'admin' && (
                    <li>
                      <NavLink
                        to="/admin"
                        className="flex items-center gap-2 text-amber-400 hover:bg-amber-500/10 hover:text-amber-300 py-2 rounded-lg"
                      >
                        <ShieldAlert className="w-4 h-4" /> Admin Console
                      </NavLink>
                    </li>
                  )}

                  <li>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 py-2 rounded-lg"
                    >
                      <LogOut className="w-4 h-4" /> Logout
                    </button>
                  </li>
                </ul>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <NavLink
                to="/login"
                className="px-4 py-2 text-sm font-medium text-slate-300 hover:text-white transition-colors"
              >
                Log In
              </NavLink>
              <NavLink
                to="/signup"
                className="px-4 py-2 text-sm font-semibold text-slate-950 bg-cyan-400 hover:bg-cyan-300 rounded-lg transition-all shadow-[0_0_15px_rgba(6,182,212,0.3)] hover:shadow-[0_0_25px_rgba(6,182,212,0.5)]"
              >
                Sign Up
              </NavLink>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}

export default Navbar;
