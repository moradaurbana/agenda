import React, { useState } from 'react';
import { StoreProvider } from './store';
import { CalendarDays, Users, LayoutDashboard, Settings, Menu, X, Home } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { Agenda } from './pages/Agenda';
import { Corretores } from './pages/Corretores';

function AppContent() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'agenda' | 'corretores'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navigation = [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'agenda', name: 'Agenda', icon: CalendarDays },
    { id: 'corretores', name: 'Corretores', icon: Users },
  ] as const;

  return (
    <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex w-64 flex-col bg-slate-900 text-white border-r border-slate-800 transition-all duration-300">
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <div className="w-8 h-8 mr-3 flex-shrink-0 flex items-center justify-center">
            {/* Styled Logo matching provided image MU */}
            <svg viewBox="0 0 100 100" className="w-8 h-8 fill-none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 60 V40 L35 50 L50 40 V60" stroke="#f97316" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M55 40 V50 C55 58 60 60 65 60 C70 60 75 58 75 50 V40" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <h1 className="text-xl font-bold tracking-tight text-white">
            Morada Urbana
          </h1>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === item.id
                    ? 'bg-orange-500/10 text-orange-400 font-medium'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className={`w-5 h-5 mr-3 transition-colors ${activeTab === item.id ? 'text-orange-500' : 'text-slate-500'}`} />
                {item.name}
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Mobile Header & Menu */}
      <div className="md:hidden fixed top-0 left-0 right-0 h-16 bg-slate-900 border-b border-slate-800 z-50 flex items-center justify-between px-4 transition-all duration-300">
        <div className="flex items-center">
           <div className="w-6 h-6 mr-2 flex-shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-6 h-6 fill-none" xmlns="http://www.w3.org/2000/svg">
              <path d="M20 60 V40 L35 50 L50 40 V60" stroke="#f97316" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M55 40 V50 C55 58 60 60 65 60 C70 60 75 58 75 50 V40" stroke="#ffffff" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
           <span className="text-lg font-bold text-white tracking-tight">Morada Urbana</span>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-300 hover:text-white transition-colors">
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-slate-900 pt-16">
          <nav className="px-4 py-4 space-y-2">
            {navigation.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileMenuOpen(false);
                  }}
                  className={`w-full flex items-center px-4 py-4 rounded-lg text-lg transition-all duration-200 ${
                    activeTab === item.id
                      ? 'bg-orange-500/10 text-orange-400 font-medium'
                      : 'text-slate-400'
                  }`}
                >
                  <Icon className={`w-6 h-6 mr-4 transition-colors ${activeTab === item.id ? 'text-orange-500' : 'text-slate-500'}`} />
                  {item.name}
                </button>
              );
            })}
          </nav>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden pt-16 md:pt-0">
        <div className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === 'dashboard' && <Dashboard />}
          {activeTab === 'agenda' && <Agenda />}
          {activeTab === 'corretores' && <Corretores />}
        </div>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
