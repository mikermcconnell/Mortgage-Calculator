import React, { useEffect, useState } from 'react';
import { MortgageInputs, Frequency } from '../types';
import { InputGroup } from './InputGroup';
import { RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';

interface CalculatorProps {
  onCalculate: (inputs: MortgageInputs) => void;
  initialData?: MortgageInputs;
  isScenario?: boolean;
}

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const defaultInputs: MortgageInputs = {
  id: 'temp',
  name: 'New Scenario',
  loanAmount: 350000,
  homeValue: 350000,
  interestRate: 6.5,
  loanTermYears: 30,
  startDate: getToday(),
  extraPayment: 0,
  propertyTaxYearly: 4200,
  homeInsuranceYearly: 1200,
  pmiMonthly: 0,
  frequency: Frequency.MONTHLY,
  closingCosts: 0,
  appreciationRate: 3.0,
  oneTimePayment: 0,
  oneTimePaymentDate: ''
};

const Calculator: React.FC<CalculatorProps> = ({ onCalculate, initialData, isScenario = false }) => {
  const [inputs, setInputs] = useState<MortgageInputs>(initialData || defaultInputs);
  const [showAdvanced, setShowAdvanced] = useState(false);

  useEffect(() => {
    // Ensure homeValue defaults to loanAmount if missing (migration for old saved scenarios)
    if (!inputs.homeValue && inputs.homeValue !== 0) {
      setInputs(prev => ({ ...prev, homeValue: prev.loanAmount }));
    }
  }, []);

  useEffect(() => {
    onCalculate(inputs);
  }, [inputs, onCalculate]);

  const handleChange = (field: keyof MortgageInputs, value: any) => {
    setInputs(prev => ({ ...prev, [field]: value }));
  };

  const handleReset = () => {
    setInputs(defaultInputs);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 h-full">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-lg font-bold text-slate-800">
          {isScenario ? 'Scenario Parameters' : 'Mortgage Parameters'}
        </h2>
        <button 
          onClick={handleReset}
          className="text-slate-500 hover:text-emerald-600 transition-colors p-2 rounded-full hover:bg-slate-100"
          title="Reset to defaults"
        >
          <RotateCcw size={18} />
        </button>
      </div>

      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
             <InputGroup 
              label="Scenario Name" 
              type="text"
              value={inputs.name} 
              onChange={(v) => handleChange('name', v)} 
            />
          </div>
          
          <InputGroup 
            label="Home Value" 
            value={inputs.homeValue || 0} 
            onChange={(v) => handleChange('homeValue', v)} 
            prefix="$" 
            step="1000"
          />
          <InputGroup 
            label="Loan Amount" 
            value={inputs.loanAmount} 
            onChange={(v) => handleChange('loanAmount', v)} 
            prefix="$" 
            step="1000"
          />
          <InputGroup 
            label="Interest Rate" 
            value={inputs.interestRate} 
            onChange={(v) => handleChange('interestRate', v)} 
            suffix="%" 
            step="0.125"
          />
          <InputGroup 
            label="Loan Term" 
            value={inputs.loanTermYears} 
            onChange={(v) => handleChange('loanTermYears', v)} 
            suffix="Years" 
          />
           <InputGroup 
            label="Start Date" 
            type="date"
            value={inputs.startDate} 
            onChange={(v) => handleChange('startDate', v)} 
          />
          
          <div className="md:col-span-1">
            <label className="text-sm font-medium text-slate-600 block mb-1">Payment Frequency</label>
            <select
              value={inputs.frequency}
              onChange={(e) => handleChange('frequency', e.target.value)}
              className="block w-full rounded-md border-slate-300 py-2.5 text-slate-900 ring-1 ring-inset ring-slate-300 focus:ring-2 focus:ring-inset focus:ring-emerald-600 sm:text-sm"
            >
              <option value={Frequency.MONTHLY}>Monthly</option>
              <option value={Frequency.BI_WEEKLY}>Bi-Weekly (Accelerated)</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h3 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Costs & Extra Payments</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <InputGroup 
              label="Annual Property Tax" 
              value={inputs.propertyTaxYearly || 0} 
              onChange={(v) => handleChange('propertyTaxYearly', v)} 
              prefix="$" 
            />
            <InputGroup 
              label="Annual Home Insurance" 
              value={inputs.homeInsuranceYearly || 0} 
              onChange={(v) => handleChange('homeInsuranceYearly', v)} 
              prefix="$" 
            />
            <InputGroup 
              label="Monthly PMI" 
              value={inputs.pmiMonthly || 0} 
              onChange={(v) => handleChange('pmiMonthly', v)} 
              prefix="$" 
            />
             <InputGroup 
              label={`Extra ${inputs.frequency === Frequency.BI_WEEKLY ? 'Bi-Weekly' : 'Monthly'} Payment`} 
              value={inputs.extraPayment || 0} 
              onChange={(v) => handleChange('extraPayment', v)} 
              prefix="$" 
              step="50"
            />
          </div>
        </div>

        {/* Collapsible Advanced Section */}
        <div className="border rounded-lg border-slate-200 overflow-hidden">
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors text-left"
          >
            <span className="text-sm font-bold text-slate-700">Advanced Options (Refi Costs, Lump Sums, Equity)</span>
            {showAdvanced ? <ChevronUp size={16} className="text-slate-500" /> : <ChevronDown size={16} className="text-slate-500" />}
          </button>
          
          {showAdvanced && (
            <div className="p-4 bg-white grid grid-cols-1 md:grid-cols-2 gap-5 border-t border-slate-200">
               <InputGroup 
                  label="Closing Costs (for Refi)" 
                  value={inputs.closingCosts || 0} 
                  onChange={(v) => handleChange('closingCosts', v)} 
                  prefix="$"
               />
               <InputGroup 
                  label="Appreciation Rate" 
                  value={inputs.appreciationRate || 0} 
                  onChange={(v) => handleChange('appreciationRate', v)} 
                  suffix="%"
                  step="0.1"
               />
               <div className="md:col-span-2 pt-2 border-t border-slate-100 mt-2">
                 <p className="text-xs font-semibold text-slate-500 mb-3 uppercase">One-time Principal Payment</p>
                 <div className="grid grid-cols-2 gap-5">
                    <InputGroup 
                      label="Amount" 
                      value={inputs.oneTimePayment || 0} 
                      onChange={(v) => handleChange('oneTimePayment', v)} 
                      prefix="$"
                    />
                    <InputGroup 
                      label="Date" 
                      type="date"
                      value={inputs.oneTimePaymentDate || ''} 
                      onChange={(v) => handleChange('oneTimePaymentDate', v)} 
                    />
                 </div>
               </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calculator;