import React from 'react';
import { Calculator, LayoutDashboard, ArrowRight } from 'lucide-react';

interface WelcomeModalProps {
  isOpen: boolean;
  onGetStarted: () => void;
  onExplore: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ isOpen, onGetStarted, onExplore }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/70 backdrop-blur-sm transition-opacity" />
      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in-95 duration-300">
        <div className="bg-emerald-600 p-6 text-white text-center relative overflow-hidden">
          {/* Decorative background circle */}
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute -top-10 -right-10 w-40 h-40 bg-white rounded-full"></div>
             <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-full"></div>
          </div>
          
          <div className="relative z-10 mx-auto bg-white/20 w-16 h-16 rounded-full flex items-center justify-center mb-4 backdrop-blur-md ring-4 ring-white/10">
            <Calculator size={32} className="text-white" />
          </div>
          <h2 className="relative z-10 text-2xl font-bold">Welcome to Mortgage Calculator</h2>
          <p className="relative z-10 text-emerald-100 mt-2 text-sm font-medium tracking-wide">Enterprise Financial Planning Tool</p>
        </div>
        
        <div className="p-8">
          <div className="mb-6 bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-4">
             <div className="text-amber-600 mt-1 shrink-0">
               <LayoutDashboard size={24} />
             </div>
             <div>
               <h4 className="font-bold text-amber-900 text-sm uppercase tracking-wider mb-1">Currently Viewing Sample Data</h4>
               <p className="text-amber-800/80 text-xs leading-relaxed">
                 The dashboard is currently populated with demonstration data to showcase the application's reporting capabilities.
               </p>
             </div>
          </div>

          <p className="text-slate-600 text-sm mb-8 leading-relaxed text-center">
            To generate accurate financial projections, amortization schedules, and AI insights, please input your actual mortgage details.
          </p>

          <div className="space-y-3">
            <button
              onClick={onGetStarted}
              className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white py-3.5 rounded-xl font-semibold transition-all shadow-lg shadow-slate-900/20 group ring-offset-2 focus:ring-2 focus:ring-slate-900"
            >
              Input My Mortgage Details
              <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <button
              onClick={onExplore}
              className="w-full py-3 text-slate-500 hover:text-slate-800 font-medium text-sm transition-colors rounded-lg hover:bg-slate-50"
            >
              I'll just look around for now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeModal;