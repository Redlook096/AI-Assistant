
import React from 'react';
import { ShortsAppState, ThemeType } from './types';

interface ThemeSelectorProps {
  appState: ShortsAppState;
  setAppState: React.Dispatch<React.SetStateAction<ShortsAppState>>;
}

const ThemeSelector: React.FC<ThemeSelectorProps> = ({ appState, setAppState }) => {
  
  const themes = [
    {
      id: ThemeType.WHATSAPP_LIGHT,
      name: "Whatsapp Light",
      type: 'whatsapp',
      bg: "bg-[#E5DDD5]",
      headerBg: "bg-[#F0F2F5]",
      headerText: "text-black",
      subText: "text-slate-500",
      bubbleMe: "bg-[#DCF8C6] text-black rounded-[8px] rounded-tr-none",
      bubbleThem: "bg-white text-black rounded-[8px] rounded-tl-none",
      pattern: true
    },
    {
      id: ThemeType.WHATSAPP_DARK,
      name: "Whatsapp Dark",
      type: 'whatsapp',
      bg: "bg-[#0B141A]",
      headerBg: "bg-[#202C33]",
      headerText: "text-white",
      subText: "text-slate-400",
      bubbleMe: "bg-[#005C4B] text-white rounded-[8px] rounded-tr-none",
      bubbleThem: "bg-[#202C33] text-white rounded-[8px] rounded-tl-none",
      pattern: true
    },
    {
      id: ThemeType.IOS_LIGHT,
      name: "iOS Light",
      type: 'ios',
      bg: "bg-white",
      headerBg: "bg-white/90 backdrop-blur-xl",
      headerText: "text-black",
      subText: "text-[#8E8E93]",
      bubbleMe: "bg-[#007AFF] text-white rounded-[20px] rounded-br-[5px]",
      bubbleThem: "bg-[#E9E9EB] text-black rounded-[20px] rounded-bl-[5px]",
      pattern: false
    },
    {
      id: ThemeType.IOS_DARK,
      name: "iOS Dark",
      type: 'ios',
      bg: "bg-black",
      headerBg: "bg-[#1c1c1e]/90 backdrop-blur-xl",
      headerText: "text-white",
      subText: "text-white",
      bubbleMe: "bg-[#007AFF] text-white rounded-[20px] rounded-br-[5px]",
      bubbleThem: "bg-[#262626] text-white rounded-[20px] rounded-bl-[5px]",
      pattern: false
    }
  ];

  const handleSelect = (id: ThemeType) => {
    setAppState(prev => ({ ...prev, selectedTheme: id }));
  };

  return (
    <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden text-slate-800 p-8 h-full overflow-y-auto">
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
      <h2 className="text-2xl font-bold text-slate-900 mb-6">Choose Theme</h2>
      
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {themes.map((theme) => (
          <div key={theme.id} className="space-y-3">
             <div 
                onClick={() => handleSelect(theme.id)}
                className={`relative cursor-pointer rounded-[32px] overflow-hidden transition-all duration-300 group h-80 shadow-md transform ${
                  appState.selectedTheme === theme.id 
                    ? 'ring-4 ring-blue-500/20 shadow-xl scale-[1.02]' 
                    : 'hover:shadow-lg border border-slate-100'
                }`}
             >
                {/* Mock Phone Container - Ensure 100% clip */}
                <div className={`w-full h-full ${theme.bg} relative flex flex-col`}>
                   
                   {/* Pattern Background */}
                   {theme.pattern && (
                      <div className="absolute inset-0 opacity-10 pointer-events-none" 
                           style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '15px 15px', color: theme.bg.includes('black') || theme.bg.includes('#0B141A') ? 'white' : 'black' }}>
                      </div>
                   )}
                   
                   {/* HEADER */}
                   {theme.type === 'ios' ? (
                       <div className={`px-4 pt-3 pb-2 ${theme.headerBg} rounded-t-[32px] relative h-14 flex items-center shrink-0 z-20 border-b border-black/5`}>
                           {/* Left */}
                           <div className="absolute left-4 flex items-center gap-0.5 z-30">
                                <i className="fa-solid fa-chevron-left text-[20px] text-[#007AFF]"></i>
                                <div className="bg-[#007AFF] h-5 min-w-[20px] px-1 rounded-full flex items-center justify-center">
                                    <span className="text-white text-[9px] font-bold">99</span>
                                </div>
                           </div>
                           {/* Center */}
                           <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-20">
                                <div className="w-8 h-8 rounded-full bg-[#8E8E93] flex items-center justify-center overflow-hidden mb-0.5 text-white text-[10px] font-bold">
                                    LS
                                </div>
                                <div className="flex items-center gap-0.5">
                                    <span className={`text-[10px] font-semibold leading-none ${theme.headerText}`}>Luke Simpson</span>
                                    <i className={`fa-solid fa-chevron-right text-[8px] opacity-40 ${theme.headerText}`}></i>
                                </div>
                           </div>
                           {/* Right */}
                           <div className="absolute right-4 z-30">
                                <i className="fa-solid fa-video text-[18px] text-[#007AFF]"></i>
                           </div>
                       </div>
                   ) : (
                       <div className={`px-3 py-2 ${theme.headerBg} flex items-center justify-between shrink-0 z-20 shadow-sm`}>
                            <div className="flex items-center gap-2">
                                <i className={`fa-solid fa-arrow-left text-lg ${theme.headerText}`}></i>
                                <div className="w-8 h-8 rounded-full bg-slate-400 flex items-center justify-center text-white text-[10px] font-bold">
                                    LS
                                </div>
                                <div className="flex flex-col">
                                    <span className={`text-sm font-bold leading-tight ${theme.headerText}`}>Luke Simpson</span>
                                    <span className={`text-[10px] ${theme.subText}`}>Online</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <i className={`fa-solid fa-video text-base ${theme.headerText}`}></i>
                                <i className={`fa-solid fa-phone text-base ${theme.headerText}`}></i>
                            </div>
                       </div>
                   )}

                   {/* MESSAGES */}
                   <div className="p-4 space-y-3 flex-1 overflow-hidden">
                       <div className="text-center mb-1">
                           <span className={`text-[10px] font-medium ${theme.subText}`}>Today 10:41 AM</span>
                       </div>

                       {/* Them: "hey bro did you really escape the matrix?" */}
                       <div className="flex flex-col items-start max-w-[85%]">
                          <div className={`px-3 py-1.5 text-[13px] leading-snug shadow-sm relative break-words ${theme.bubbleThem}`}>
                              hey bro did you really escape the matrix?
                              {theme.type === 'whatsapp' && (
                                <div className="float-right ml-2 mt-1 flex items-center gap-1">
                                    <span className="text-[9px] opacity-60">10:00</span>
                                </div>
                              )}
                          </div>
                       </div>

                       {/* Me: "yes I did" */}
                       <div className="flex flex-col items-end self-end max-w-[85%] ml-auto">
                          <div className={`px-3 py-1.5 text-[13px] leading-snug shadow-sm relative break-words ${theme.bubbleMe}`}>
                              yes I did
                              {theme.type === 'whatsapp' && (
                                <div className="float-right ml-2 mt-1 flex items-center gap-1">
                                    <span className="text-[9px] opacity-60">10:01</span>
                                    <i className="fa-solid fa-check-double text-blue-400 text-[9px]"></i>
                                </div>
                              )}
                          </div>
                       </div>
                   </div>

                </div>
             </div>
             <p className="font-bold text-slate-800 text-center text-sm">{theme.name}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default ThemeSelector;



