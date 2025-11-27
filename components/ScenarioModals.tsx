import React, { useState, useEffect } from 'react';
import { X, Save, Trash2, FolderOpen, Calendar, DollarSign, Check } from 'lucide-react';
import { MortgageInputs } from '../types';
import { formatCurrency } from '../utils/finance';
import { format } from 'date-fns';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div 
        className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity" 
        onClick={onClose}
      />
      <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="flex items-center justify-between p-4 border-b border-slate-100 bg-slate-50">
          <h3 className="font-bold text-slate-800">{title}</h3>
          <button 
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200 transition-colors"
          >
            <X size={20} />
          </button>
        </div>
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  );
};

interface SaveModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (name: string) => void;
  defaultName: string;
}

export const SaveScenarioModal: React.FC<SaveModalProps> = ({ isOpen, onClose, onSave, defaultName }) => {
  const [name, setName] = useState(defaultName);

  useEffect(() => {
    if (isOpen) setName(defaultName);
  }, [isOpen, defaultName]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(name);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Save Scenario">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Scenario Name
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border-slate-300 shadow-sm focus:border-emerald-500 focus:ring-emerald-500 sm:text-sm p-2 border"
            placeholder="e.g., Dream Home 2024"
            autoFocus
          />
          <p className="mt-2 text-xs text-slate-500">
            This will save the current parameters to your local browser storage.
          </p>
        </div>
        <div className="flex justify-end gap-3 mt-6">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-emerald-600 rounded-lg hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
          >
            <Save size={16} />
            Save Scenario
          </button>
        </div>
      </form>
    </Modal>
  );
};

interface LoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoad: (scenario: MortgageInputs) => void;
  savedScenarios: MortgageInputs[];
  onDelete: (id: string) => void;
}

export const LoadScenarioModal: React.FC<LoadModalProps> = ({ 
  isOpen, onClose, onLoad, savedScenarios, onDelete 
}) => {
  if (!isOpen) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Load Scenario">
      <div className="space-y-4">
        {savedScenarios.length === 0 ? (
          <div className="text-center py-8 text-slate-500">
            <FolderOpen size={48} className="mx-auto mb-3 text-slate-300" />
            <p>No saved scenarios found.</p>
            <p className="text-xs mt-1">Save a scenario to see it here.</p>
          </div>
        ) : (
          <div className="max-h-[300px] overflow-y-auto custom-scrollbar space-y-2 pr-1">
            {savedScenarios.map((scenario) => (
              <div 
                key={scenario.id}
                className="group flex items-center justify-between p-3 rounded-lg border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50 transition-all cursor-pointer"
                onClick={() => { onLoad(scenario); onClose(); }}
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900">{scenario.name}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-1">
                    <span className="flex items-center gap-1">
                      <DollarSign size={12} />
                      {formatCurrency(scenario.loanAmount)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Calendar size={12} />
                      {scenario.loanTermYears} yrs @ {scenario.interestRate}%
                    </span>
                  </div>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); onDelete(scenario.id); }}
                  className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete Scenario"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
};
