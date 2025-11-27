import React, { useState, useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { AmortizationRow } from '../types';

interface ChartProps {
  data: AmortizationRow[]; // Current / Baseline
  comparisonData?: AmortizationRow[]; // Strategy / New Scenario
}

type ChartView = 'AMORTIZATION' | 'EQUITY' | 'BREAKDOWN';

const AmortizationChart: React.FC<ChartProps> = ({ data, comparisonData }) => {
  const [view, setView] = useState<ChartView>('AMORTIZATION');

  // 1. Area Chart Data (Amortization & Equity)
  const chartData = useMemo(() => {
    const dataMap = new Map<string, any>();

    // Process Baseline
    data.forEach(row => {
      const key = row.date; // MMM yyyy
      dataMap.set(key, {
        date: key,
        balanceCurrent: row.remainingBalance,
        equityCurrent: row.equity,
        interestCurrent: row.totalInterestPaid,
        sortDate: new Date(row.date)
      });
    });

    // Process Comparison (Strategy) if exists
    if (comparisonData) {
      comparisonData.forEach(row => {
        const key = row.date;
        const existing = dataMap.get(key) || { date: key, sortDate: new Date(row.date) };
        dataMap.set(key, {
          ...existing,
          balanceStrategy: row.remainingBalance,
          equityStrategy: row.equity,
          interestStrategy: row.totalInterestPaid
        });
      });
    }

    // Convert to array and sort
    const merged = Array.from(dataMap.values()).sort((a, b) => a.sortDate.getTime() - b.sortDate.getTime());
    
    // Sampling for performance
    if (merged.length > 200) {
      return merged.filter((_, i) => i % 6 === 0 || i === merged.length - 1);
    }
    return merged;
  }, [data, comparisonData]);

  // 2. Bar Chart Data (Annual Payment Breakdown)
  // We prioritize the Strategy (Comparison) data if available, otherwise Current data.
  const annualData = useMemo(() => {
    const source = comparisonData || data;
    const map = new Map<number, { year: string, interest: number, principal: number, extra: number }>();

    source.forEach(row => {
      const d = new Date(row.date);
      const year = d.getFullYear();
      
      if (!map.has(year)) {
        map.set(year, { year: year.toString(), interest: 0, principal: 0, extra: 0 });
      }
      
      const entry = map.get(year)!;
      // row.principal includes extra payment in our finance engine, so we separate them for the stack
      const basePrincipal = Math.max(0, row.principal - row.extraPayment);
      
      entry.interest += row.interest;
      entry.principal += basePrincipal;
      entry.extra += row.extraPayment;
    });

    return Array.from(map.values());
  }, [data, comparisonData]);

  return (
    <div className="w-full h-full flex flex-col">
      <div className="flex justify-between items-center mb-4 no-print">
        <div className="flex gap-2 bg-slate-100 p-1 rounded-lg">
           <button 
             onClick={() => setView('AMORTIZATION')}
             className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${view === 'AMORTIZATION' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Balance
           </button>
           <button 
             onClick={() => setView('EQUITY')}
             className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${view === 'EQUITY' ? 'bg-white text-emerald-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Equity
           </button>
           <button 
             onClick={() => setView('BREAKDOWN')}
             className={`px-3 py-1.5 text-xs font-medium rounded-md transition-all ${view === 'BREAKDOWN' ? 'bg-white text-amber-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
           >
             Payment Breakdown
           </button>
        </div>
        
        {/* Legend for Comparison Mode (Only relevant for Line/Area charts) */}
        {comparisonData && view !== 'BREAKDOWN' && (
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400"></span>
              <span className="text-slate-500">Current</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="text-slate-700 font-bold">Strategy</span>
            </div>
          </div>
        )}
         {/* Legend for Breakdown Mode */}
         {view === 'BREAKDOWN' && (
          <div className="flex items-center gap-4 text-xs">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-red-400"></span>
              <span className="text-slate-500">Interest</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span className="text-slate-500">Principal</span>
            </div>
             <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
              <span className="text-slate-500">Extra Pay</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="flex-1 min-h-[350px]">
        <ResponsiveContainer width="100%" height="100%">
          {view === 'BREAKDOWN' ? (
            <BarChart data={annualData} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="year" 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false} 
                tickLine={false} 
              />
              <YAxis 
                tickFormatter={(val) => `$${val / 1000}k`} 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false} 
                tickLine={false} 
              />
              <Tooltip 
                cursor={{fill: '#f1f5f9'}}
                formatter={(value: number) => `$${Math.round(value).toLocaleString()}`}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend iconType="circle" />
              <Bar dataKey="interest" name="Interest" stackId="a" fill="#f87171" radius={[0, 0, 4, 4]} />
              <Bar dataKey="principal" name="Principal" stackId="a" fill="#34d399" />
              <Bar dataKey="extra" name="Extra Payment" stackId="a" fill="#6366f1" radius={[4, 4, 0, 0]} />
            </BarChart>
          ) : (
            <AreaChart
              data={chartData}
              margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis 
                dataKey="date" 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false}
                tickLine={false}
                minTickGap={50}
              />
              <YAxis 
                tickFormatter={(val) => `$${val / 1000}k`} 
                tick={{fontSize: 12, fill: '#64748b'}} 
                axisLine={false}
                tickLine={false}
              />
              <Tooltip 
                formatter={(value: number, name: string) => {
                  const labelMap: Record<string, string> = {
                    balanceCurrent: 'Balance (Current)',
                    balanceStrategy: 'Balance (Strategy)',
                    equityCurrent: 'Equity (Current)',
                    equityStrategy: 'Equity (Strategy)',
                    interestCurrent: 'Interest (Current)',
                    interestStrategy: 'Interest (Strategy)'
                  };
                  return [`$${value.toLocaleString()}`, labelMap[name] || name];
                }}
                contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              
              {view === 'AMORTIZATION' ? (
                <>
                  <defs>
                    <linearGradient id="colorBalanceCurrent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#94a3b8" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#94a3b8" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorBalanceStrategy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>

                  <Area 
                    type="monotone" 
                    dataKey="balanceCurrent" 
                    stroke={comparisonData ? "#94a3b8" : "#ef4444"} 
                    fill={comparisonData ? "url(#colorBalanceCurrent)" : "url(#colorBalanceCurrent)"}
                    strokeWidth={2}
                    name="balanceCurrent"
                  />
                  
                  {comparisonData && (
                    <Area 
                      type="monotone" 
                      dataKey="balanceStrategy" 
                      stroke="#10b981" 
                      fill="url(#colorBalanceStrategy)" 
                      strokeWidth={2}
                      name="balanceStrategy"
                    />
                  )}
                </>
              ) : (
                 <>
                   <defs>
                    <linearGradient id="colorEquityCurrent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#64748b" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#64748b" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorEquityStrategy" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.1}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                   <Area 
                    type="monotone" 
                    dataKey="equityCurrent" 
                    stroke="#64748b" 
                    fill="url(#colorEquityCurrent)" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="equityCurrent"
                  />
                  {comparisonData && (
                     <Area 
                      type="monotone" 
                      dataKey="equityStrategy" 
                      stroke="#3b82f6" 
                      fill="url(#colorEquityStrategy)" 
                      strokeWidth={2}
                      name="equityStrategy"
                    />
                  )}
                </>
              )}
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default AmortizationChart;