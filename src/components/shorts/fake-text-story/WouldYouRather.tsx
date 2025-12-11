
import React, { useState } from 'react';
import { ShortsAppState } from './types';
import { generateWYRContent } from './services/geminiService';

interface WouldYouRatherProps {
  appState: ShortsAppState;
  setAppState: React.Dispatch<React.SetStateAction<ShortsAppState>>;
}

const WouldYouRather: React.FC<WouldYouRatherProps> = ({ appState, setAppState }) => {
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);

  const handleMagicGenerate = async () => {
    if (!topic.trim()) return;
    setIsGenerating(true);
    try {
      const data = await generateWYRContent(topic);
      setAppState(prev => ({
        ...prev,
        wyr: {
          ...prev.wyr,
          optionA: data.optionA,
          optionB: data.optionB,
          percentageA: data.percentageA
        }
      }));
    } catch (e) {
      alert("Failed to generate question.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
       <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
       {/* Header */}
       <div>
        <h2 className="text-xl font-bold text-slate-900 mb-2">Scenario Config</h2>
        <p className="text-sm text-slate-500">Create engaging 'Would You Rather' questions.</p>
      </div>

       {/* AI Generation */}
       <div className="p-4 bg-gradient-to-r from-purple-900/10 to-slate-800/10 rounded-xl border border-purple-500/30 space-y-3">
         <div className="flex items-center justify-between">
            <label className="block text-sm font-medium text-purple-700">✨ Magic Generate</label>
            <span className="text-xs text-purple-700 bg-purple-100 px-2 py-1 rounded">AI Powered</span>
         </div>
         <div className="flex gap-2">
            <input 
              type="text"
              placeholder="E.g., difficult choices, food, super powers..."
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="flex-1 bg-white border border-slate-200 text-slate-800 rounded-lg px-4 py-2 focus:ring-2 focus:ring-purple-500 focus:outline-none placeholder-slate-400"
            />
            <button 
              onClick={handleMagicGenerate}
              disabled={isGenerating}
              className="bg-purple-600 hover:bg-purple-500 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            >
              {isGenerating ? <i className="fa-solid fa-spinner fa-spin"></i> : <i className="fa-solid fa-wand-magic-sparkles"></i>}
            </button>
         </div>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {/* Option A */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex justify-between items-center">
                 <h3 className="font-bold text-red-500">Option A (Top)</h3>
                 <input 
                    type="color" 
                    value={appState.wyr.colorA}
                    onChange={(e) => setAppState(prev => ({...prev, wyr: {...prev.wyr, colorA: e.target.value}}))}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent"
                 />
            </div>
            <textarea
                value={appState.wyr.optionA}
                onChange={(e) => setAppState(prev => ({...prev, wyr: {...prev.wyr, optionA: e.target.value}}))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-red-500 focus:outline-none"
                rows={2}
            />
             <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-400">Percentage:</span>
                <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    value={appState.wyr.percentageA}
                    onChange={(e) => setAppState(prev => ({...prev, wyr: {...prev.wyr, percentageA: parseInt(e.target.value)}}))}
                    className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-500"
                />
                <span className="text-sm font-mono text-slate-800 w-8">{appState.wyr.percentageA}%</span>
            </div>
        </div>

        {/* Option B */}
        <div className="p-4 bg-white rounded-xl border border-slate-200 space-y-3 shadow-sm">
            <div className="flex justify-between items-center">
                 <h3 className="font-bold text-blue-500">Option B (Bottom)</h3>
                 <input 
                    type="color" 
                    value={appState.wyr.colorB}
                    onChange={(e) => setAppState(prev => ({...prev, wyr: {...prev.wyr, colorB: e.target.value}}))}
                    className="w-8 h-8 rounded cursor-pointer bg-transparent"
                 />
            </div>
            <textarea
                value={appState.wyr.optionB}
                onChange={(e) => setAppState(prev => ({...prev, wyr: {...prev.wyr, optionB: e.target.value}}))}
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:outline-none"
                rows={2}
            />
            <div className="flex items-center space-x-2 opacity-50">
                <span className="text-xs text-slate-400">Percentage:</span>
                <div className="flex-1 h-2 bg-slate-200 rounded-lg overflow-hidden">
                    <div style={{ width: `${100 - appState.wyr.percentageA}%` }} className="h-full bg-blue-500"></div>
                </div>
                <span className="text-sm font-mono text-slate-800 w-8">{100 - appState.wyr.percentageA}%</span>
            </div>
        </div>
      </div>
    </div>
  );
};

export default WouldYouRather;





