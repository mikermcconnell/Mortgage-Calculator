import React from 'react';
import { ViewState } from '../types';
import { LayoutDashboard, Calculator, GitCompare, Bot, Building } from 'lucide-react';

interface SidebarProps {
  activeView: ViewState;
  setActiveView: (view: ViewState) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeView, setActiveView }) => {
  const menuItems = [
    { id: 'DASHBOARD', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'CALCULATOR', label: 'Mortgage Calculator', icon: Calculator },
    { id: 'SCENARIOS', label: 'Scenario Planner', icon: GitCompare },
    { id: 'AI_ADVISOR', label: 'AI Financial Advisor', icon: Bot },
  ];

  return (
    <div className="w-64 bg-slate-900 text-white flex flex-col h-screen fixed left-0 top-0 shadow-xl z-20 pt-[env(safe-area-inset-top)]">
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="bg-emerald-500 p-2 rounded-lg">
          <Building size={24} className="text-white" />
        </div>
        <h1 className="text-xl font-bold tracking-tight">Mortgage Calculator</h1>
      </div>
      
      <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = activeView === item.id;
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id as ViewState)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
                isActive 
                  ? 'bg-emerald-600 text-white shadow-md' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon size={20} />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-800">
        <div className="text-[10px] text-slate-500 text-center leading-tight mb-2">
           Not a lender. Calculations are estimates for educational purposes only. Rates subject to change.
        </div>
        <div className="text-xs text-slate-600 text-center">
          Enterprise Edition v1.0.4
        </div>
      </div>
    </div>
  );
};

export default Sidebar;