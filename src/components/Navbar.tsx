import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { RefreshCw, Menu, X, User, LogOut, BarChart2, Plus, Search, ClipboardList } from 'lucide-react';
import { useStore } from '../store/useStore';
import { Button } from './ui';
import { clsx } from 'clsx';

export function Navbar() {
  const { currentUser, logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = React.useState(false);
  const [userMenuOpen, setUserMenuOpen] = React.useState(false);

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/list-item', label: 'List an Item', icon: <Plus className="h-3.5 w-3.5" /> },
    { to: '/find', label: 'Find Resources', icon: <Search className="h-3.5 w-3.5" /> },
    { to: '/activity', label: 'My Activity', icon: <ClipboardList className="h-3.5 w-3.5" /> },
    { to: '/impact', label: 'Impact Dashboard', icon: <BarChart2 className="h-3.5 w-3.5" /> },
  ];

  const isActive = (to: string) =>
    to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

  return (
    <nav className="sticky top-0 z-40 bg-white border-b border-charcoal-100 shadow-sm">
      <div className="container-main">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-green-primary rounded-lg flex items-center justify-center group-hover:bg-green-forest transition-colors">
              <RefreshCw className="h-4 w-4 text-white" />
            </div>
            <span className="text-xl font-bold text-charcoal-800">
              Re<span className="text-green-primary">Loop</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map(link => (
              <Link
                key={link.to}
                to={link.to}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-150',
                  isActive(link.to)
                    ? 'text-green-primary bg-green-50'
                    : 'text-charcoal-500 hover:text-charcoal-700 hover:bg-charcoal-50'
                )}
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-3">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(o => !o)}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-charcoal-50 transition-colors"
                  id="user-menu-btn"
                >
                  <div className="w-7 h-7 bg-green-primary rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-semibold">
                      {currentUser.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                  <div className="text-left">
                    <p className="text-sm font-medium text-charcoal-700 leading-none">{currentUser.name}</p>
                    <p className="text-xs text-charcoal-400 leading-none mt-0.5">{currentUser.role}</p>
                  </div>
                </button>
                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-lg border border-charcoal-100 py-1 z-50">
                    <Link
                      to="/activity"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-4 py-2.5 text-sm text-charcoal-600 hover:bg-charcoal-50"
                    >
                      <ClipboardList className="h-4 w-4" />
                      My Activity
                    </Link>
                    <hr className="my-1 border-charcoal-100" />
                    <button
                      onClick={() => { logout(); setUserMenuOpen(false); navigate('/'); }}
                      className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-red-500 hover:bg-red-50"
                      id="logout-btn"
                    >
                      <LogOut className="h-4 w-4" />
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => navigate('/auth?mode=login')}
                  id="signin-btn"
                >
                  Sign In
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/auth?mode=register')}
                  id="getstarted-btn"
                >
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-charcoal-500 hover:bg-charcoal-50"
            onClick={() => setMenuOpen(o => !o)}
            id="mobile-menu-btn"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-charcoal-100 bg-white px-4 py-3 space-y-1">
          {navLinks.map(link => (
            <Link
              key={link.to}
              to={link.to}
              onClick={() => setMenuOpen(false)}
              className={clsx(
                'flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium',
                isActive(link.to)
                  ? 'text-green-primary bg-green-50'
                  : 'text-charcoal-600 hover:bg-charcoal-50'
              )}
            >
              {link.icon}
              {link.label}
            </Link>
          ))}
          <div className="pt-2 border-t border-charcoal-100 flex gap-2">
            {currentUser ? (
              <button
                onClick={() => { logout(); setMenuOpen(false); navigate('/'); }}
                className="flex items-center gap-2 text-sm text-red-500 px-3 py-2"
              >
                <LogOut className="h-4 w-4" />
                Sign Out ({currentUser.name})
              </button>
            ) : (
              <>
                <Button variant="ghost" size="sm" onClick={() => { navigate('/auth?mode=login'); setMenuOpen(false); }}>Sign In</Button>
                <Button variant="primary" size="sm" onClick={() => { navigate('/auth?mode=register'); setMenuOpen(false); }}>Get Started</Button>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
