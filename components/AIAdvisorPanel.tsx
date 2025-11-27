import React, { useState } from 'react';
import { MortgageResult } from '../types';
import { getFinancialAdvice } from '../services/geminiService';
import { Sparkles } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

interface AIAdvisorPanelProps {
  primaryScenario: MortgageResult;
  secondaryScenario?: MortgageResult;
}

const AIAdvisorPanel: React.FC<AIAdvisorPanelProps> = ({ primaryScenario, secondaryScenario }) => {
  const [advice, setAdvice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [imgError, setImgError] = useState(false);

  const handleGetAdvice = async () => {
    setLoading(true);
    const result = await getFinancialAdvice(primaryScenario, secondaryScenario);
    setAdvice(result);
    setLoading(false);
  };

  // Winston v9 - Professional Senior Look
  const avatarUrl = "https://api.dicebear.com/9.x/avataaars/svg?seed=Winston&backgroundColor=c0aede&clothing=blazerAndShirt&clothingColor=262e33&eyes=default&eyebrows=default&mouth=smile&top=shortHairTheCaesarSidePart&topColor=e8e8e8&accessories=prescription02&skinColor=edb98a";

  return (
    <div className="bg-gradient-to-br from-slate-800 to-slate-900 text-white rounded-xl shadow-lg p-6 border border-slate-700 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-900/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none"></div>

      <div className="flex items-start gap-4 mb-6 relative z-10">
        <div className="shrink-0 relative">
          {imgError ? (
            <div className="w-16 h-16 rounded-full border-2 border-slate-400 shadow-xl bg-slate-200 flex items-center justify-center text-slate-500 font-bold text-xl">
              W
            </div>
          ) : (
            <img 
              src={avatarUrl}
              alt="Winston - Senior Mortgage Specialist" 
              className="w-16 h-16 rounded-full border-2 border-slate-400 shadow-xl bg-slate-200"
              onError={() => setImgError(true)}
            />
          )}
          <div className="absolute -bottom-1 -right-1 bg-emerald-500 w-4 h-4 rounded-full border-2 border-slate-900" title="Available"></div>
        </div>
        <div>
            <h3 className="text-xl font-bold text-white">Winston</h3>
            <p className="text-emerald-200 text-sm font-medium">Senior Mortgage Specialist</p>
            <p className="text-slate-400 text-xs mt-0.5">Powered by Gemini 2.5 Flash</p>
        </div>
      </div>

      {!advice && !loading && (
        <div className="bg-white/5 rounded-xl p-5 border border-white/10 backdrop-blur-sm relative z-10">
            <p className="text-slate-200 mb-4 text-sm leading-relaxed font-serif italic">
               "Good day. I'm Winston. Over my career, I've helped structure thousands of mortgage plans. A home loan isn't just a monthly bill; it's a strategic financial instrument. Shall we review your current position?"
            </p>
            <button 
                onClick={handleGetAdvice}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-6 py-3 rounded-lg font-medium transition-all shadow-lg shadow-emerald-900/30 group border border-emerald-600"
            >
                <Sparkles size={18} className="text-emerald-200 group-hover:text-white transition-colors" />
                Consult with Winston
            </button>
        </div>
      )}

      {loading && (
        <div className="py-8 flex flex-col items-center justify-center space-y-4 bg-white/5 rounded-xl border border-white/10">
            <div className="relative">
              <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-emerald-400"></div>
            </div>
            <p className="text-emerald-200 text-sm font-medium animate-pulse">Winston is analyzing your loan...</p>
        </div>
      )}

      {advice && !loading && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="bg-white/5 rounded-xl p-6 border border-white/10 backdrop-blur-md">
                {/* Speech Bubble Arrow */}
                <div className="absolute -top-2 left-8 w-4 h-4 bg-white/5 border-t border-l border-white/10 transform rotate-45 backdrop-blur-md"></div>
                
                <div className="prose prose-invert prose-sm max-w-none text-slate-100 font-light">
                   <ReactMarkdown 
                      components={{
                        strong: ({node, ...props}) => <span className="text-emerald-200 font-bold" {...props} />,
                        ul: ({node, ...props}) => <ul className="space-y-2 my-2" {...props} />,
                        li: ({node, ...props}) => <li className="flex gap-2" {...props}><span className="text-emerald-500 mt-1">❖</span><span>{props.children}</span></li>,
                        h3: ({node, ...props}) => <h3 className="text-white font-serif text-lg mt-4 mb-2 border-b border-white/10 pb-1" {...props} />,
                        p: ({node, ...props}) => <p className="mb-3 leading-relaxed opacity-90" {...props} />
                      }}
                   >
                    {advice}
                   </ReactMarkdown>
                </div>
            </div>
            
            <div className="mt-4 flex justify-between items-center px-2">
                <span className="text-[10px] text-slate-500 uppercase tracking-widest">Professional Opinion</span>
                 <button 
                    onClick={handleGetAdvice}
                    className="text-xs text-emerald-300 hover:text-white hover:underline transition-colors flex items-center gap-1"
                >
                    <Sparkles size={12} />
                    Consult Winston again
                </button>
            </div>
        </div>
      )}
    </div>
  );
};

export default AIAdvisorPanel;