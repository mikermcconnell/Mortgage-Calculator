import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Calculator from './components/Calculator';
import ScenarioCard from './components/ScenarioCard';
import AmortizationChart from './components/AmortizationChart';
import AIAdvisorPanel from './components/AIAdvisorPanel';
import { StrategyPanel } from './components/StrategyPanel';
import { SaveScenarioModal, LoadScenarioModal } from './components/ScenarioModals';
import WelcomeModal from './components/WelcomeModal';
import { MortgageInputs, MortgageResult, ViewState, Frequency } from './types';
import { calculateMortgage, downloadCSV, formatCurrencyPrecise } from './utils/finance';
import { Table, Save, FolderOpen, CheckCircle, Download, TrendingUp, ArrowRight, Clock, DollarSign, ArrowUpRight } from 'lucide-react';

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const today = getToday();

const initialMortgage: MortgageInputs = {
  id: 'main',
  name: 'Current Mortgage (Sample)',
  loanAmount: 450000,
  homeValue: 450000,
  interestRate: 6.875,
  loanTermYears: 30,
  startDate: today,
  extraPayment: 0,
  propertyTaxYearly: 5200,
  homeInsuranceYearly: 1400,
  pmiMonthly: 0,
  frequency: Frequency.MONTHLY,
  closingCosts: 0,
  appreciationRate: 3.0,
  oneTimePayment: 0,
  annualPaymentIncrease: 0
};

const STORAGE_KEY_SAVED = 'mortgageflow_saved_scenarios';
const STORAGE_KEY_ACTIVE_A = 'mortgageflow_active_inputs_A';
const VISITED_KEY = 'mortgageflow_has_visited';

function App() {
  const [activeView, setActiveView] = useState<ViewState>('DASHBOARD');
  const [showWelcome, setShowWelcome] = useState(false);

  // Initialize state from LocalStorage if available (Auto-Load), otherwise use defaults
  const [inputsA, setInputsA] = useState<MortgageInputs>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_ACTIVE_A);
    return saved ? JSON.parse(saved) : initialMortgage;
  });

  // Strategy Inputs (Derived from InputsA initially, but modified in Scenario Planner)
  const [scenarioInputs, setScenarioInputs] = useState<MortgageInputs>(inputsA);

  // Persistence State
  const [savedScenarios, setSavedScenarios] = useState<MortgageInputs[]>([]);
  const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
  const [isLoadModalOpen, setIsLoadModalOpen] = useState(false);
  const [notification, setNotification] = useState<string | null>(null);

  // Derived calculations
  const resultA = useMemo(() => calculateMortgage(inputsA), [inputsA]);
  // resultStrategy calculates based on scenarioInputs which are modified by StrategyPanel
  const resultStrategy = useMemo(() => calculateMortgage(scenarioInputs), [scenarioInputs]);

  // Load scenarios on mount and check first visit
  useEffect(() => {
    // Check if user has visited before
    const hasVisited = localStorage.getItem(VISITED_KEY);
    if (!hasVisited) {
      setShowWelcome(true);
    }

    // Load saved scenarios list
    const saved = localStorage.getItem(STORAGE_KEY_SAVED);
    if (saved) {
      try {
        setSavedScenarios(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved scenarios", e);
      }
    }
  }, []);

  // Auto-Save Effect: Whenever inputsA changes, save to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY_ACTIVE_A, JSON.stringify(inputsA));
  }, [inputsA]);

  const handleWelcomeGetStarted = () => {
    localStorage.setItem(VISITED_KEY, 'true');
    setShowWelcome(false);
    setActiveView('CALCULATOR');
    setInputsA(prev => ({ ...prev, name: 'My Mortgage' }));
  };

  const handleWelcomeExplore = () => {
    localStorage.setItem(VISITED_KEY, 'true');
    setShowWelcome(false);
  };

  const showNotification = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleOpenSave = () => {
    setIsSaveModalOpen(true);
  };

  const handleOpenLoad = () => {
    setIsLoadModalOpen(true);
  };

  const confirmSave = (name: string) => {
    // We save the STRATEGY as a scenario if we are in scenario view, or inputsA if in Calc
    const inputsToSave = activeView === 'SCENARIOS' ? scenarioInputs : inputsA;
    
    const newScenario = {
      ...inputsToSave,
      id: crypto.randomUUID(),
      name: name
    };

    const updated = [...savedScenarios, newScenario];
    setSavedScenarios(updated);
    localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(updated));

    if (activeView === 'SCENARIOS') setScenarioInputs(prev => ({...prev, name}));
    else setInputsA(prev => ({ ...prev, name }));

    showNotification(`Scenario "${name}" saved successfully`);
  };

  const confirmLoad = (scenario: MortgageInputs) => {
    // Ensure new fields exist for old saved data
    if (!scenario.homeValue) scenario.homeValue = scenario.loanAmount;

    // Loading ALWAYS updates the Main Calculator (InputsA) as it is the "Current Workspace"
    setInputsA({ ...scenario, id: 'main' });
    
    // Also reset strategy to match
    setScenarioInputs({ ...scenario, id: 'main' });

    showNotification(`Scenario "${scenario.name}" loaded into workspace`);
  };

  const handleDeleteScenario = (id: string) => {
    const updated = savedScenarios.filter(s => s.id !== id);
    setSavedScenarios(updated);
    localStorage.setItem(STORAGE_KEY_SAVED, JSON.stringify(updated));
  };

  // "Promote Strategy" - Takes current strategy inputs and makes them the active mortgage
  const handleApplyStrategy = () => {
    setInputsA({
      ...scenarioInputs,
      id: 'main', // Reset ID to main
      name: scenarioInputs.name.includes('(Strategy)') ? scenarioInputs.name.replace(' (Strategy)', '') : scenarioInputs.name
    });
    setActiveView('DASHBOARD');
    showNotification("Strategy applied as your active mortgage");
  };

  const renderDashboard = () => (
    <div className="space-y-6 animate-in fade-in duration-300">
      <header className="mb-8 flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Dashboard</h2>
          <p className="text-slate-500">Overview of your current mortgage trajectory.</p>
        </div>
        <button
          onClick={() => downloadCSV(resultA.schedule, resultA.inputs.name)}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors no-print"
        >
          <Download size={16} />
          Export Schedule
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[450px] flex flex-col">
            <h3 className="font-bold text-slate-800 mb-2">Loan Performance & Equity</h3>
            <AmortizationChart data={resultA.schedule} />
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden no-print">
            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h3 className="font-bold text-slate-800 flex items-center gap-2">
                <Table size={16} />
                Upcoming Payments
              </h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-slate-50 text-slate-500 font-medium">
                  <tr>
                    <th className="px-4 py-3">Date</th>
                    <th className="px-4 py-3">Payment</th>
                    <th className="px-4 py-3">Principal</th>
                    <th className="px-4 py-3">Interest</th>
                    <th className="px-4 py-3">Balance</th>
                    <th className="px-4 py-3">Equity</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {resultA.schedule.slice(0, 5).map((row) => (
                    <tr key={row.paymentNumber} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-medium text-slate-900">{row.date}</td>
                      <td className="px-4 py-3">{formatCurrencyPrecise(row.payment)}</td>
                      <td className="px-4 py-3 text-emerald-600">{formatCurrencyPrecise(row.principal)}</td>
                      <td className="px-4 py-3 text-red-500">{formatCurrencyPrecise(row.interest)}</td>
                      <td className="px-4 py-3 text-slate-600">{formatCurrencyPrecise(row.remainingBalance)}</td>
                      <td className="px-4 py-3 text-indigo-600 font-medium">{formatCurrencyPrecise(row.equity)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <ScenarioCard result={resultA} isBaseline />
          <div className="no-print">
            <AIAdvisorPanel primaryScenario={resultA} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderCalculator = () => (
    <div className="h-full animate-in fade-in duration-300">
      <header className="mb-6 flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Mortgage Calculator</h2>
          <p className="text-slate-500">Adjust parameters to see real-time updates.</p>
        </div>
        <div className="flex gap-2 no-print">
          <button
            onClick={handleOpenLoad}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors shadow-sm"
          >
            <FolderOpen size={16} />
            Load
          </button>
          <button
            onClick={handleOpenSave}
            className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm"
          >
            <Save size={16} />
            Save Calculation
          </button>
        </div>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
        <div className="lg:col-span-4 no-print">
          <Calculator onCalculate={setInputsA} initialData={inputsA} />
        </div>
        <div className="lg:col-span-8 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ScenarioCard result={resultA} />
            <div className="bg-emerald-5 rounded-xl p-6 border border-emerald-100 flex flex-col justify-center relative overflow-hidden">
              <div className="absolute right-0 top-0 opacity-10 text-emerald-900">
                <TrendingUp size={120} />
              </div>
              <h3 className="text-emerald-900 font-bold mb-2 z-10">Projected Interest</h3>
              <p className="text-3xl font-bold text-emerald-600 z-10">
                ${resultA.totalInterest.toLocaleString(undefined, { maximumFractionDigits: 0 })}
              </p>
              <p className="text-emerald-700/70 text-sm mt-2 z-10 max-w-[80%]">
                With a {inputsA.interestRate}% rate over {inputsA.loanTermYears} years.
              </p>
            </div>
          </div>
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px]">
            <h3 className="font-bold text-slate-800 mb-4">Projection Chart</h3>
            <AmortizationChart data={resultA.schedule} />
          </div>
        </div>
      </div>
    </div>
  );

  const renderScenarios = () => {
    const interestSaved = resultA.totalInterest - resultStrategy.totalInterest;
    const timeSavedYears = (resultA.schedule.length / (inputsA.frequency === Frequency.BI_WEEKLY ? 26 : 12)) - (resultStrategy.schedule.length / (scenarioInputs.frequency === Frequency.BI_WEEKLY ? 26 : 12));
    const isModified = JSON.stringify(inputsA) !== JSON.stringify(scenarioInputs);
    
    return (
      <div className="animate-in fade-in duration-300 pb-20">
        <header className="mb-6 flex justify-between items-end">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Scenario Planner</h2>
            <p className="text-slate-500">Test strategies like extra payments or bi-weekly frequency against your current loan.</p>
          </div>
          <div className="flex gap-2 no-print">
            {isModified && (
              <button
                onClick={handleApplyStrategy}
                className="flex items-center gap-2 px-4 py-2 bg-emerald-600 text-white rounded-lg text-sm font-medium hover:bg-emerald-700 transition-colors shadow-sm"
              >
                <ArrowUpRight size={16} />
                Apply to Dashboard
              </button>
            )}
            <button
              onClick={handleOpenSave}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700 transition-colors shadow-sm"
            >
              <Save size={16} />
              Save Strategy
            </button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-8">
          {/* Left Column: Strategy Controls */}
          <div className="lg:col-span-4 space-y-6 no-print">
            <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
               <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-100">
                 <h3 className="font-bold text-slate-800">Current Mortgage</h3>
                 <span className="text-xs bg-slate-100 text-slate-600 px-2 py-1 rounded font-medium">Baseline</span>
               </div>
               <div className="space-y-3">
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Balance</span>
                   <span className="font-medium text-slate-900">${resultA.inputs.loanAmount.toLocaleString()}</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Rate / Term</span>
                   <span className="font-medium text-slate-900">{resultA.inputs.interestRate}% / {resultA.inputs.loanTermYears}yr</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-slate-500">Interest Cost</span>
                   <span className="font-medium text-slate-900">${resultA.totalInterest.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
                 </div>
               </div>
            </div>

            <StrategyPanel 
              currentInputs={inputsA}
              strategyInputs={scenarioInputs}
              onChange={setScenarioInputs}
              onReset={() => setScenarioInputs(inputsA)}
            />
          </div>

          {/* Right Column: Visualization & Impact */}
          <div className="lg:col-span-8 space-y-6">
             {/* Impact Cards */}
             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className={`p-6 rounded-xl border flex flex-col justify-center relative overflow-hidden transition-all ${interestSaved > 0 ? 'bg-emerald-600 border-emerald-500 text-white' : 'bg-white border-slate-200'}`}>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign size={18} className={interestSaved > 0 ? 'text-emerald-200' : 'text-slate-400'} />
                        <span className={`text-sm font-medium ${interestSaved > 0 ? 'text-emerald-100' : 'text-slate-500'}`}>Interest Savings</span>
                      </div>
                      <p className={`text-3xl font-bold ${interestSaved > 0 ? 'text-white' : 'text-slate-900'}`}>
                         {interestSaved > 0 ? `$${interestSaved.toLocaleString(undefined, {maximumFractionDigits: 0})}` : '$0'}
                      </p>
                      <p className={`text-xs mt-2 ${interestSaved > 0 ? 'text-emerald-100' : 'text-slate-400'}`}>
                         {interestSaved > 0 ? 'Money kept in your pocket' : 'No savings with current strategy'}
                      </p>
                    </div>
                </div>

                <div className={`p-6 rounded-xl border flex flex-col justify-center relative overflow-hidden transition-all ${timeSavedYears > 0 ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white border-slate-200'}`}>
                    <div className="relative z-10">
                      <div className="flex items-center gap-2 mb-1">
                        <Clock size={18} className={timeSavedYears > 0 ? 'text-indigo-200' : 'text-slate-400'} />
                        <span className={`text-sm font-medium ${timeSavedYears > 0 ? 'text-indigo-100' : 'text-slate-500'}`}>Time Saved</span>
                      </div>
                      <p className={`text-3xl font-bold ${timeSavedYears > 0 ? 'text-white' : 'text-slate-900'}`}>
                         {timeSavedYears > 0.1 ? `${timeSavedYears.toFixed(1)} Years` : '0 Years'}
                      </p>
                      <p className={`text-xs mt-2 ${timeSavedYears > 0 ? 'text-indigo-100' : 'text-slate-400'}`}>
                         {timeSavedYears > 0 ? 'Mortgage free sooner' : 'Standard payoff timeline'}
                      </p>
                    </div>
                </div>
             </div>

             {/* Chart */}
             <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm h-[400px] flex flex-col">
                <h3 className="font-bold text-slate-800 mb-2">Scenario Comparison</h3>
                <AmortizationChart 
                   data={resultA.schedule} 
                   comparisonData={isModified ? resultStrategy.schedule : undefined} 
                />
             </div>
             
             {/* AI Panel */}
             <div className="pt-2 no-print">
               <AIAdvisorPanel primaryScenario={resultA} secondaryScenario={resultStrategy} />
             </div>
          </div>
        </div>
      </div>
    );
  };

  const renderAdvisor = () => (
    <div className="max-w-3xl mx-auto animate-in fade-in duration-300">
      <header className="mb-8 text-center">
        <h2 className="text-3xl font-bold text-slate-900 mb-2">AI Financial Advisor</h2>
        <p className="text-slate-500">Consult with Winston, our Senior Mortgage Specialist, about your long-term strategy.</p>
      </header>
      <AIAdvisorPanel primaryScenario={resultA} />

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-lg border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-2">Net Worth Strategy</h4>
          <p className="text-sm text-slate-600">
            Ask Winston about your home equity projection. With a {inputsA.appreciationRate}% appreciation rate, how much wealth will this property generate in 10 years?
          </p>
        </div>
        <div className="bg-white p-6 rounded-lg border border-slate-200">
          <h4 className="font-bold text-slate-800 mb-2">Recasting vs Refinancing</h4>
          <p className="text-sm text-slate-600">Not sure if you should refinance? Ask Winston to compare the closing costs vs interest rate drop for your {inputsA.interestRate}% loan.</p>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex font-sans">
      <style>{`
        @media print {
          aside, .no-print { display: none !important; }
          main { margin-left: 0 !important; padding: 0 !important; overflow: visible !important; height: auto !important; }
          body { background: white !important; }
          .bg-slate-50 { background: white !important; }
          ::-webkit-scrollbar { display: none; }
        }
      `}</style>
      <Sidebar activeView={activeView} setActiveView={setActiveView} />

      <main className="flex-1 ml-64 p-8 overflow-y-auto h-screen custom-scrollbar relative">
        {notification && (
          <div className="fixed top-8 right-8 z-50 bg-slate-900 text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-3 animate-in slide-in-from-top-5 duration-300 no-print">
            <CheckCircle size={20} className="text-emerald-400" />
            <span className="font-medium text-sm">{notification}</span>
          </div>
        )}

        {activeView === 'DASHBOARD' && renderDashboard()}
        {activeView === 'CALCULATOR' && renderCalculator()}
        {activeView === 'SCENARIOS' && renderScenarios()}
        {activeView === 'AI_ADVISOR' && renderAdvisor()}
      </main>

      <div className="no-print">
        <SaveScenarioModal
          isOpen={isSaveModalOpen}
          onClose={() => setIsSaveModalOpen(false)}
          onSave={confirmSave}
          defaultName={activeView === 'SCENARIOS' ? scenarioInputs.name + ' (Strategy)' : inputsA.name}
        />

        <LoadScenarioModal
          isOpen={isLoadModalOpen}
          onClose={() => setIsLoadModalOpen(false)}
          onLoad={confirmLoad}
          savedScenarios={savedScenarios}
          onDelete={handleDeleteScenario}
        />

        <WelcomeModal 
          isOpen={showWelcome} 
          onGetStarted={handleWelcomeGetStarted} 
          onExplore={handleWelcomeExplore}
        />
      </div>
    </div>
  );
}

export default App;