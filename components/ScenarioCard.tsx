import React from 'react';
import { MortgageResult, Frequency } from '../types';
import { formatCurrency, formatCurrencyPrecise } from '../utils/finance';
import { TrendingDown, Calendar, DollarSign, PiggyBank, Briefcase } from 'lucide-react';

interface ScenarioCardProps {
  result: MortgageResult;
  isBaseline?: boolean;
}

const ScenarioCard: React.FC<ScenarioCardProps> = ({ result, isBaseline }) => {
  const isBiWeekly = result.inputs.frequency === Frequency.BI_WEEKLY;
  const paymentLabel = isBiWeekly ? 'Bi-Weekly (P&I)' : 'Monthly (P&I)';
  const totalLabel = isBiWeekly ? 'Total Bi-Weekly' : 'Total Monthly';
  
  const hasClosingCosts = result.inputs.closingCosts && result.inputs.closingCosts > 0;

  return (
    <div className={`rounded-xl p-6 border ${isBaseline ? 'bg-white border-emerald-200 ring-1 ring-emerald-100' : 'bg-white border-slate-200'}`}>
      <div className="flex justify-between items-start mb-4">
        <div>
           {isBaseline && <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider mb-1 block">Active</span>}
           <h3 className="font-bold text-slate-900 text-lg truncate max-w-[200px]" title={result.inputs.name}>{result.inputs.name}</h3>
           <p className="text-sm text-slate-500">
            {result.inputs.interestRate}% Int • {result.inputs.loanTermYears} Yrs
            <span className="ml-2 inline-flex items-center rounded-md bg-slate-50 px-2 py-1 text-xs font-medium text-slate-600 ring-1 ring-inset ring-slate-500/10">
              {result.inputs.frequency}
            </span>
           </p>
        </div>
        <div className="bg-slate-50 p-2 rounded-lg">
           <DollarSign className="text-slate-600" size={20} />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <div>
            <p className="text-xs text-slate-500 mb-1">{paymentLabel}</p>
            <p className="text-xl font-bold text-slate-900">{formatCurrencyPrecise(result.monthlyPayment)}</p>
        </div>
        <div>
            <p className="text-xs text-slate-500 mb-1">{totalLabel}</p>
            <p className="text-xl font-bold text-emerald-700">{formatCurrencyPrecise(result.totalPayment)}</p>
             <p className="text-[10px] text-slate-400">Incl. Tax, Ins {result.inputs.pmiMonthly ? '& PMI' : ''}</p>
        </div>
      </div>

      {hasClosingCosts && (
         <div className="mb-4 bg-indigo-50 p-2 rounded flex items-center gap-2 text-indigo-800 text-xs font-medium">
             <Briefcase size={14} />
             <span>Upfront Costs: {formatCurrency(result.inputs.closingCosts || 0)}</span>
         </div>
      )}

      <div className="space-y-3 pt-4 border-t border-slate-100">
        <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-600">
                <PiggyBank size={16} />
                <span>Total Interest</span>
            </div>
            <span className="font-semibold text-slate-800">{formatCurrency(result.totalInterest)}</span>
        </div>
        <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-600">
                <TrendingDown size={16} />
                <span>Payoff Date</span>
            </div>
            <span className="font-semibold text-slate-800">{result.payoffDate}</span>
        </div>
         <div className="flex items-center justify-between text-sm">
            <div className="flex items-center gap-2 text-slate-600">
                <Calendar size={16} />
                <span>Payments</span>
            </div>
            <span className="font-semibold text-slate-800">{result.schedule.length} {isBiWeekly ? 'Bi-Weeks' : 'Months'}</span>
        </div>
      </div>
    </div>
  );
};

export default ScenarioCard;