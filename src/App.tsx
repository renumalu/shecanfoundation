import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Heart, Sun, Moon, LogIn, LogOut, ShieldCheck, 
  Menu, X, Sparkles, BookOpen, Clock, Activity, MessageSquare 
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext.js';
import ToastContainer, { ToastMessage } from './components/Toast.js';
import { Hero, About, Statistics, Programs, Testimonials, FAQ } from './components/HomeSections.js';
import Contact from './pages/Contact.js';
import Volunteer from './pages/Volunteer.js';
import Login from './pages/Login.js';
import Register from './pages/Register.js';
import AdminDashboard from './pages/AdminDashboard.js';

type PageType = 'home' | 'volunteer' | 'contact' | 'login' | 'register' | 'admin';

function AppContent() {
  const [activePage, setActivePage] = useState<PageType>('home');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const { user, isAuthenticated, logout, darkMode, toggleDarkMode } = useAuth();

  // Toast adder helper
  const addToast = (type: 'success' | 'error' | 'info', text: string) => {
    const newToast: ToastMessage = {
      id: 'toast_' + Math.random().toString(36).substring(2, 9),
      type,
      text,
    };
    setToasts(prev => [...prev, newToast]);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  // Switch tabs and scroll helper
  const handleAnchorNavigate = (anchorId: string) => {
    setActivePage('home');
    setIsMobileMenuOpen(false);
    setTimeout(() => {
      const element = document.getElementById(anchorId);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 150);
  };

  const handlePageNavigate = (page: PageType) => {
    setActivePage(page);
    setIsMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Render proper pane based on tab status
  const renderPage = () => {
    switch (activePage) {
      case 'home':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-0"
          >
            <Hero onNavigate={handlePageNavigate} />
            <About />
            <Statistics />
            <Programs onNavigate={handlePageNavigate} />
            <Testimonials />
            <FAQ />
          </motion.div>
        );
      case 'contact':
        return (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <Contact addToast={addToast} />
          </motion.div>
        );
      case 'volunteer':
        return (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.35 }}
          >
            <Volunteer addToast={addToast} />
          </motion.div>
        );
      case 'login':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            <Login onNavigate={handlePageNavigate} addToast={addToast} />
          </motion.div>
        );
      case 'register':
        return (
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
          >
            <Register onNavigate={handlePageNavigate} addToast={addToast} />
          </motion.div>
        );
      case 'admin':
        return (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-[85vh]"
          >
            <AdminDashboard addToast={addToast} onNavigate={handlePageNavigate} />
          </motion.div>
        );
      default:
        return <Hero onNavigate={handlePageNavigate} />;
    }
  };

  const menuItems = [
    { label: 'Home', action: () => handlePageNavigate('home'), type: 'route', active: activePage === 'home' },
    { label: 'About', action: () => handleAnchorNavigate('about'), type: 'anchor' },
    { label: 'Programs', action: () => handleAnchorNavigate('programs'), type: 'anchor' },
    { label: 'Volunteer', action: () => handlePageNavigate('volunteer'), type: 'route', active: activePage === 'volunteer' },
    { label: 'Contact', action: () => handlePageNavigate('contact'), type: 'route', active: activePage === 'contact' },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between transition-colors duration-300">
      
      {/* 1. STICKY TOP NAVBAR */}
      <header className="sticky top-0 z-40 w-full glass-card border-b border-gray-200/50 dark:border-slate-800/40 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between">
          
          {/* Logo Brand */}
          <button 
            onClick={() => handlePageNavigate('home')}
            className="flex items-center gap-2.5 text-left bg-transparent border-none cursor-pointer focus:outline-none"
          >
            <div className="relative w-10 h-10 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white shadow-md">
              <Heart className="w-5.5 h-5.5 fill-current text-white" />
            </div>
            <div>
              <span className="block text-base font-extrabold font-display leading-tight text-gray-900 dark:text-white tracking-tight">
                She Can
              </span>
              <span className="block text-[10px] uppercase font-bold tracking-widest text-[#FF6B9A] leading-none">
                Foundation
              </span>
            </div>
          </button>

          {/* Desktop Navigation Link row */}
          <nav className="hidden lg:flex items-center gap-7">
            {menuItems.map((item, i) => (
              <button
                key={i}
                onClick={item.action}
                className={`text-sm font-semibold transition-all cursor-pointer ${
                  item.active 
                    ? 'text-primary dark:text-primary font-bold' 
                    : 'text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-[#FF6B9A]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* User Controls and Special Admin Actions */}
          <div className="hidden lg:flex items-center gap-4">
            
            {/* Dark Mode toggle trigger */}
            <button 
              onClick={toggleDarkMode}
              className="p-2.5 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 hover:text-primary dark:hover:text-[#FF6B9A] transition-all cursor-pointer border border-gray-200/30 dark:border-slate-800/50"
              title="Toggle Dark Aesthetics"
            >
              {darkMode ? <Sun className="w-4.5 h-4.5" /> : <Moon className="w-4.5 h-4.5" />}
            </button>

            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                {user?.role === 'admin' && (
                  <button
                    onClick={() => handlePageNavigate('admin')}
                    className={`px-4.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all shadow-sm shadow-primary/20 hover:scale-[1.02] cursor-pointer ${
                      activePage === 'admin'
                        ? 'bg-gradient-to-r from-primary to-indigo-600 text-white'
                        : 'bg-white dark:bg-slate-800 border border-gray-200 dark:border-slate-700 text-primary hover:bg-gray-50'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Admin Dashboard</span>
                  </button>
                )}

                <div className="text-right leading-none">
                  <span className="block text-xs font-bold text-gray-800 dark:text-gray-200">{user?.name}</span>
                  <span className="text-[9px] text-gray-400 capitalize">{user?.role} portal</span>
                </div>

                <button
                  onClick={() => {
                    logout();
                    addToast('info', 'Logged out of portal securely.');
                    handlePageNavigate('home');
                  }}
                  className="px-3.5 py-2 border border-gray-200 dark:border-slate-700/80 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-rose-500 hover:border-rose-300 flex items-center gap-1.5 transition-all cursor-pointer"
                  title="Sign Out Session"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => handlePageNavigate('login')}
                  className="px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-gray-700 dark:text-gray-200 hover:bg-gray-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                >
                  Log In
                </button>
                <button
                  onClick={() => handlePageNavigate('register')}
                  className="px-4.5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-white bg-primary hover:bg-primary/95 shadow-md shadow-primary/30 transition-all cursor-pointer"
                >
                  Register
                </button>
              </div>
            )}
          </div>

          {/* Mobile responsive toggle icon */}
          <div className="flex items-center gap-3 lg:hidden">
            <button 
              onClick={toggleDarkMode}
              className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 cursor-pointer"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl bg-gray-100 dark:bg-slate-800 text-gray-700 dark:text-gray-200 cursor-pointer"
              aria-label="Toggle Navigation Tray"
            >
              {isMobileMenuOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>

        </div>

        {/* MOBILE MENU DRAWER SLIDE */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div 
              className="lg:hidden border-t border-gray-150 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="px-6 py-5 flex flex-col gap-4">
                
                {/* Links */}
                {menuItems.map((item, i) => (
                  <button
                    key={i}
                    onClick={item.action}
                    className="w-full text-left py-1 text-sm font-bold text-gray-700 dark:text-gray-200 hover:text-primary"
                  >
                    {item.label}
                  </button>
                ))}

                <hr className="border-gray-100 dark:border-slate-800 my-1" />

                {/* Login status inside mobile menu */}
                {isAuthenticated ? (
                  <div className="space-y-3.5">
                    {user?.role === 'admin' && (
                      <button
                        onClick={() => handlePageNavigate('admin')}
                        className="w-full py-2.5 px-4 bg-primary text-white text-xs font-bold uppercase tracking-wide rounded-xl flex items-center justify-center gap-2"
                      >
                        <ShieldCheck className="w-4.5 h-4.5" />
                        <span>Admin Console</span>
                      </button>
                    )}
                    <div className="flex items-center justify-between text-xs text-gray-400">
                      <span>Logged in: <strong>{user?.name}</strong></span>
                      <span className="uppercase text-[10px] font-bold text-secondary">{user?.role}</span>
                    </div>
                    <button
                      onClick={() => {
                        logout();
                        addToast('info', 'Logged out secure.');
                        handlePageNavigate('home');
                      }}
                      className="w-full py-2.5 text-center bg-gray-50 dark:bg-slate-800 hover:bg-rose-50 text-rose-500 font-bold border border-gray-150 dark:border-slate-800 text-xs uppercase tracking-wide rounded-xl"
                    >
                      Sign Out
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <button
                      onClick={() => handlePageNavigate('login')}
                      className="w-full py-2.5 text-center bg-gray-50 dark:bg-slate-805 text-gray-700 dark:text-gray-200 font-bold text-xs uppercase tracking-wide rounded-xl border border-gray-200/50 dark:border-slate-800"
                    >
                      Log In
                    </button>
                    <button
                      onClick={() => handlePageNavigate('register')}
                      className="w-full py-2.5 text-center bg-primary text-white font-bold text-xs uppercase tracking-wide rounded-xl shadow-md"
                    >
                      Register
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* 2. MAIN CORE VIEWPORT BODY */}
      <main className="flex-grow">
        <AnimatePresence mode="wait">
          {renderPage()}
        </AnimatePresence>
      </main>

      {/* 3. REUSABLE FOOTER */}
      <footer className="bg-white dark:bg-slate-950 border-t border-gray-100 dark:border-slate-900/60 transition-colors">
        <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          
          {/* Logo column */}
          <div className="md:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5 text-left">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white font-bold p-0.5">
                SC
              </div>
              <div>
                <span className="block text-sm font-extrabold font-display text-gray-900 dark:text-white leading-tight">
                  She Can Foundation
                </span>
                <span className="block text-[9px] uppercase font-bold tracking-widest text-secondary leading-none">
                  Empowering Women, Transforming Lives
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500 leading-relaxed max-w-sm">
              We create economic agency, parity development and professional computing skills bootcamps for adult women and young girls everywhere. Connect as a volunteer or student today!
            </p>
          </div>

          {/* Quick links */}
          <div className="md:col-span-3 space-y-3 ms-0 md:ms-8">
            <h4 className="text-xs uppercase font-bold tracking-widest text-[#FF6B9A] font-display">NGO Portal Navigation</h4>
            <ul className="space-y-2 text-xs text-gray-500">
              <li><button onClick={() => handlePageNavigate('home')} className="hover:text-primary hover:underline bg-transparent border-none text-left cursor-pointer p-0">Home Landing</button></li>
              <li><button onClick={() => handleAnchorNavigate('about')} className="hover:text-primary hover:underline bg-transparent border-none text-left cursor-pointer p-0">About Mission</button></li>
              <li><button onClick={() => handleAnchorNavigate('programs')} className="hover:text-primary hover:underline bg-transparent border-none text-left cursor-pointer p-0">Impact Programs</button></li>
              <li><button onClick={() => handlePageNavigate('volunteer')} className="hover:text-primary hover:underline bg-transparent border-none text-left cursor-pointer p-0">Become a Volunteer</button></li>
              <li><button onClick={() => handlePageNavigate('contact')} className="hover:text-primary hover:underline bg-transparent border-none text-left cursor-pointer p-0">Contact Support</button></li>
            </ul>
          </div>

          {/* Admin link helper */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-widest text-[#FF6B9A] font-display">Special System Accents</h4>
            <p className="text-xs text-gray-500">
              Seed system administrators manage roles, audit entries, export volunteers/messages, and update communication pipelines.
            </p>
            <div className="flex items-center gap-2 pt-1.5">
              <button 
                onClick={() => handlePageNavigate('login')}
                className="px-3.5 py-1.5 bg-gray-500 dark:bg-slate-800 hover:bg-primary hover:text-white rounded-lg text-[10.5px] font-bold text-gray-700 dark:text-gray-300 tracking-wider uppercase transition-all cursor-pointer flex items-center gap-1 border border-gray-200/40 dark:border-slate-800"
              >
                <LogIn className="w-3.5 h-3.5" /> Staff Core login
              </button>
            </div>
          </div>

        </div>

        {/* Deep bottom copy */}
        <div className="border-t border-gray-100 dark:border-slate-900/70 py-6 text-center text-[10.5px] text-gray-400 bg-gray-50/50 dark:bg-slate-950/85">
          <p>© {new Date().getFullYear()} She Can Foundation Non-Profit Organization. All rights registered. Secured via Encrypted JWT Authentication.</p>
        </div>
      </footer>

      {/* 4. IMMERSIVE ANIMATED TOAST MESSAGES */}
      <ToastContainer toasts={toasts} onClose={removeToast} />
      
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
