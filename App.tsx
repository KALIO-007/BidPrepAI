import React, { useState } from 'react';
import { Dashboard } from './components/Dashboard';
import { TenderWorkspace } from './components/TenderWorkspace';
import { Tender, TenderStatus } from './types';
import { Briefcase, LayoutDashboard, Settings, Bell, Search, UserCircle, ChevronRight, FileText, BarChart } from 'lucide-react';

// Mock Data remains the same
const MOCK_TENDERS: Tender[] = [
  {
    id: '1',
    title: 'Cloud Infrastructure Migration',
    client: 'Dept of Transport',
    deadline: '2023-11-15',
    value: '$2.5M',
    status: TenderStatus.DRAFTING,
    progress: 45,
    description: "The Department seeks a qualified vendor to migrate legacy on-premise servers to a hybrid cloud environment. \n\nRequirements:\n1. Must demonstrate ISO 27001 certification.\n2. Proposed solution must maintain 99.99% uptime.\n3. Include a detailed transition plan with rollback capabilities.\n4. Staff must have AWS Solutions Architect Professional certifications.\n5. Provide 3 case studies of similar government projects."
  },
  {
    id: '2',
    title: 'Municipal Waste Management 2024',
    client: 'City Council',
    deadline: '2023-12-01',
    value: '$12M',
    status: TenderStatus.PLANNING,
    progress: 10
  },
  {
    id: '3',
    title: 'Employee Training Portal',
    client: 'TechCorp Global',
    deadline: '2023-10-30',
    value: '$450k',
    status: TenderStatus.REVIEW,
    progress: 90
  },
  {
    id: '4',
    title: 'Cybersecurity Audit Services',
    client: 'FinBank Ltd',
    deadline: '2023-11-20',
    value: '$1.2M',
    status: TenderStatus.SUBMITTED,
    progress: 100
  }
];

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<'dashboard' | 'workspace'>('dashboard');
  const [selectedTenderId, setSelectedTenderId] = useState<string | null>(null);

  const handleSelectTender = (id: string) => {
    setSelectedTenderId(id);
    setCurrentView('workspace');
  };

  const handleBackToDashboard = () => {
    setSelectedTenderId(null);
    setCurrentView('dashboard');
  };

  const selectedTender = MOCK_TENDERS.find(t => t.id === selectedTenderId);

  return (
    <div className="flex h-screen bg-[#F8FAFC] text-slate-900 font-sans overflow-hidden">
      {/* Sidebar - Dark, Corporate */}
      <aside className="w-[280px] bg-[#0f172a] text-slate-300 flex flex-col flex-shrink-0 border-r border-slate-800 shadow-2xl z-20">
        <div className="h-16 flex items-center px-6 border-b border-slate-800/50">
          <div className="flex items-center gap-3 text-white font-bold text-lg tracking-tight">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-900/50">
              <Briefcase size={16} className="text-white" />
            </div>
            <span>BidPrepAI</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          <div className="px-2 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Overview</div>
          <NavItem 
            icon={<LayoutDashboard size={18} />} 
            label="Dashboard" 
            active={currentView === 'dashboard'} 
            onClick={handleBackToDashboard}
          />
          <NavItem icon={<FileText size={18} />} label="All Tenders" />
          <NavItem icon={<BarChart size={18} />} label="Analytics" />
          
          <div className="px-2 mt-8 mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Configuration</div>
          <NavItem icon={<Settings size={18} />} label="Settings" />
        </nav>

        <div className="p-4 border-t border-slate-800/50 bg-[#0B1120]">
          <div className="flex items-center gap-3 hover:bg-slate-800/50 p-2 rounded-lg cursor-pointer transition-colors">
            <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
              JS
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">John Smith</p>
              <p className="text-xs text-slate-500 truncate">Lead Bid Manager</p>
            </div>
            <ChevronRight size={14} className="text-slate-600" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        {/* Top Navbar */}
        <header className="h-16 bg-white border-b border-slate-200/60 flex justify-between items-center px-8 flex-shrink-0 shadow-sm z-10">
          <div className="flex items-center w-full max-w-md">
            <div className="relative w-full group">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
              <input 
                type="text" 
                placeholder="Search tenders, documents, or insights..." 
                className="w-full bg-slate-50 border border-slate-200 rounded-full pl-10 pr-4 py-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all placeholder:text-slate-400"
              />
            </div>
          </div>
          <div className="flex items-center space-x-3 ml-4">
            <button className="p-2.5 text-slate-500 hover:bg-slate-50 hover:text-indigo-600 rounded-full transition-colors relative border border-transparent hover:border-slate-100">
              <Bell size={18} />
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-rose-500 rounded-full ring-2 ring-white"></span>
            </button>
            <div className="h-8 w-px bg-slate-200 mx-2"></div>
            <button className="flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors">
               <span>Help</span>
            </button>
          </div>
        </header>

        {/* View Area */}
        <div className="flex-1 overflow-auto bg-[#F8FAFC]">
          {currentView === 'dashboard' ? (
            <div className="p-8 max-w-[1600px] mx-auto">
              <div className="mb-8 flex justify-between items-end">
                <div>
                  <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Dashboard Overview</h2>
                  <p className="text-slate-500 mt-1">Welcome back, John. Here is your daily briefing.</p>
                </div>
                <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg text-sm font-medium hover:bg-slate-50 transition-colors shadow-sm">
                        Export Report
                    </button>
                    <button className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm shadow-indigo-200">
                        + New Tender
                    </button>
                </div>
              </div>
              <Dashboard tenders={MOCK_TENDERS} onSelectTender={handleSelectTender} />
            </div>
          ) : (
            selectedTender && (
              <TenderWorkspace 
                tender={selectedTender} 
                onBack={handleBackToDashboard} 
              />
            )
          )}
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, active = false, onClick }: any) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 mb-1 ${
      active 
        ? 'bg-indigo-600/10 text-indigo-400 border-l-2 border-indigo-500 rounded-l-none' 
        : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800'
    }`}
  >
    {icon}
    <span>{label}</span>
  </button>
);

export default App;