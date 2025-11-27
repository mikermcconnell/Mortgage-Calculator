
import React from 'react';
import { MortgageInputs, Frequency } from '../types';
import { InputGroup } from './InputGroup';
import { RotateCcw, TrendingUp, Calendar, Zap, RefreshCw, BarChart3 } from 'lucide-react';

interface StrategyPanelProps {
  currentInputs: MortgageInputs;
  strategyInputs: MortgageInputs;
  onChange: (updated: MortgageInputs) => void;
  onReset: () => void;
}

export const StrategyPanel: React.FC<StrategyPanelProps> = ({ 
  currentInputs, 
  strategyInputs, 
  onChange,
  onReset 
}) => {
  
  const handleChange = (field: keyof MortgageInputs, value: any) => {
    onChange({ ...strategyInputs, [field]: value });
  };

  const isModified = JSON.stringify(currentInputs) !== JSON.stringify(strategyInputs);

  return (
    <div className="bg-white rounded-xl shadow-lg border border-indigo-100 overflow-hidden h-full flex flex-col">
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-6 text-white flex justify-between items-center">
        <div>
           <h3 className="font-bold text-lg flex items-center gap-2">
             <TrendingUp size={20} className="text-indigo-200"/>
             Strategy Adjustments
           </h3>
           <p className="text-indigo-200 text-xs mt-1">Test improvements against your current loan</p>
        </div>
        {isModified && (
          <button 
            onClick={onReset}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-white/10 hover:bg-white/20 text-white rounded text-xs font-medium transition-colors backdrop-blur-sm"
          >
            <RotateCcw size={14} />
            Reset to Current
          </button>
        )}
      </div>

      <div className="p-6 space-y-8 flex-1 overflow-y-auto custom-scrollbar">
        
        {/* Section 1: Payment Frequency */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-emerald-100 text-emerald-700 rounded-md">
                <Zap size={16} />
             </div>
             <h4 className="font-semibold text-slate-800">Accelerated Payments</h4>
          </div>
          <p className="text-sm text-slate-500 mb-3">
            Switching to Bi-Weekly payments results in 13 full payments per year instead of 12.
          </p>
          <div className="grid grid-cols-2 gap-3">
             <button
                onClick={() => handleChange('frequency', Frequency.MONTHLY)}
                className={`py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                   strategyInputs.frequency === Frequency.MONTHLY
                   ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500'
                   : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
             >
                Monthly
             </button>
             <button
                onClick={() => handleChange('frequency', Frequency.BI_WEEKLY)}
                className={`py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                   strategyInputs.frequency === Frequency.BI_WEEKLY
                   ? 'bg-indigo-50 border-indigo-500 text-indigo-700 ring-1 ring-indigo-500'
                   : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
             >
                Bi-Weekly
             </button>
          </div>
        </div>

        {/* Section 2: Refinance / Modification */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
           <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-violet-100 text-violet-700 rounded-md">
                <RefreshCw size={16} />
             </div>
             <h4 className="font-semibold text-slate-800">Refinance / Modify Terms</h4>
          </div>
          <p className="text-xs text-slate-400 mb-2">
             Simulate a lower interest rate or a shorter loan term.
          </p>
          <div className="grid grid-cols-2 gap-4">
            <InputGroup 
              label="Interest Rate"
              value={strategyInputs.interestRate}
              onChange={(v) => handleChange('interestRate', v)}
              suffix="%"
              step="0.125"
            />
            <InputGroup 
              label="Loan Term"
              value={strategyInputs.loanTermYears}
              onChange={(v) => handleChange('loanTermYears', v)}
              suffix="Yrs"
            />
          </div>
        </div>

        {/* Section 3: Extra Payment */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
           <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-amber-100 text-amber-700 rounded-md">
                <TrendingUp size={16} />
             </div>
             <h4 className="font-semibold text-slate-800">Recurring Extra Payment</h4>
          </div>
          <InputGroup 
            label={`Add to every ${strategyInputs.frequency === Frequency.BI_WEEKLY ? 'Bi-Week' : 'Month'}`}
            value={strategyInputs.extraPayment || 0}
            onChange={(v) => handleChange('extraPayment', v)}
            prefix="$"
            step="50"
          />
        </div>

        {/* Section 4: Annual Step Up */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
           <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-sky-100 text-sky-700 rounded-md">
                <BarChart3 size={16} />
             </div>
             <h4 className="font-semibold text-slate-800">Annual Payment Step-Up</h4>
          </div>
          <p className="text-xs text-slate-400 mb-2">
             Increase your total payment by a small percentage every year (e.g., matching salary raises).
          </p>
          <InputGroup 
            label="Annual Increase %"
            value={strategyInputs.annualPaymentIncrease || 0}
            onChange={(v) => handleChange('annualPaymentIncrease', v)}
            suffix="%"
            step="0.5"
          />
        </div>

        {/* Section 5: Lump Sum */}
        <div className="space-y-4 pt-6 border-t border-slate-100">
          <div className="flex items-center gap-2 mb-2">
             <div className="p-1.5 bg-blue-100 text-blue-700 rounded-md">
                <Calendar size={16} />
             </div>
             <h4 className="font-semibold text-slate-800">One-Time Lump Sum</h4>
          </div>
          <div className="grid grid-cols-1 gap-4">
             <InputGroup 
                label="Amount"
                value={strategyInputs.oneTimePayment || 0}
                onChange={(v) => handleChange('oneTimePayment', v)}
                prefix="$"
                step="1000"
             />
             <InputGroup 
                label="Date (Approx)"
                type="date"
                value={strategyInputs.oneTimePaymentDate || ''}
                onChange={(v) => handleChange('oneTimePaymentDate', v)}
             />
          </div>
        </div>
      </div>
    </div>
  );
};
