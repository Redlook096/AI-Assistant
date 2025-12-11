
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageSquare, 
  SplitSquareHorizontal, 
  Captions, 
  ArrowLeft, 
  Film 
} from 'lucide-react';
import FakeTextStory from './shorts/fake-text-story/FakeTextStory';
import PhonePreview from './shorts/fake-text-story/PhonePreview';
import ThemeSelector from './shorts/fake-text-story/ThemeSelector';
import WouldYouRather from './shorts/fake-text-story/WouldYouRather';
import { ShortsAppState, WizardTab, ThemeType } from './shorts/fake-text-story/types';

export function AIShortsInterface() {
  const [appState, setAppState] = useState<ShortsAppState>({
    activeWizardTab: WizardTab.SCRIPT,
    selectedTheme: ThemeType.IOS_DARK,
    backgroundColor: '#00b140', // Green Screen Default
    chatScale: 0.85, // Default 85%
    clockTime: '10:41 AM',
    notificationCount: 99,
    story: {
      contactName: 'Unknown',
      contactImage: '',
      messages: [
        { id: '1', sender: 'them', text: 'hello', timestamp: '10:00 AM' },
        { id: '2', sender: 'me', text: 'hey bro', timestamp: '10:01 AM' },
        { id: '3', sender: 'me', text: 'what is going on?', timestamp: '10:02 AM' },
        { id: '4', sender: 'them', text: 'nothing much', timestamp: '10:03 AM' }
      ],
      batteryLevel: 100,
      isPlaying: false,
      currentTime: 0,
      totalDuration: 0
    },
    wyr: {
      optionA: 'Be invisible',
      optionB: 'Can fly',
      percentageA: 50,
      colorA: '#ef4444',
      colorB: '#3b82f6'
    }
  });

  const [activeMode, setActiveMode] = useState<'menu' | 'fake-text' | 'wyr' | 'captions'>('menu');
  const [isLoading, setIsLoading] = useState(false);
  const minuteInputRef = useRef<HTMLInputElement>(null);

  const handleModeSelect = (mode: 'fake-text' | 'wyr' | 'captions') => {
      if (mode === 'fake-text') {
          setIsLoading(true);
          setActiveMode(mode); // Switch immediately to mount components
          setTimeout(() => {
              setIsLoading(false);
          }, 5000);
      } else {
          setActiveMode(mode);
      }
  };

  const handleTabChange = (tab: WizardTab) => {
      setAppState(prev => ({ ...prev, activeWizardTab: tab }));
  };

  // Helper to parse clock time for the picker
  const getClockComponents = () => {
      const t = appState.clockTime.split(' ');
      const timeParts = t[0].split(':');
      return {
          hour: timeParts[0] || '10',
          minute: timeParts[1] || '41',
          period: t[1] || 'AM'
      };
  };

  const handleTimeInput = (type: 'hour' | 'minute', value: string) => {
      // Allow free typing, don't restrict to numbers immediately
      const current = getClockComponents();
      
      let newHour = current.hour;
      let newMinute = current.minute;

      if (type === 'hour') {
          newHour = value;
          // Auto-focus logic can remain if length is 2 and it's a number
          if (value.length === 2 && /^\d+$/.test(value)) {
              minuteInputRef.current?.focus();
          }
      } else {
          newMinute = value;
      }
      
      const timeStr = `${newHour}:${newMinute} ${current.period}`;
      setAppState(prev => ({ ...prev, clockTime: timeStr }));
  };

  const handleTimeBlur = (type: 'hour' | 'minute') => {
     // No strict clamping to allow "freely type anything" as requested
     // But we can ensure it's not empty
      const current = getClockComponents();
      let h = current.hour;
      let m = current.minute;

      if (type === 'hour' && !h) h = '12';
      if (type === 'minute' && !m) m = '00';

      setAppState(prev => ({ ...prev, clockTime: `${h}:${m} ${current.period}` }));
  };

  const setPeriod = (p: string) => {
      const current = getClockComponents();
      setAppState(prev => ({ ...prev, clockTime: `${current.hour}:${current.minute} ${p}` }));
  };

  const renderContent = () => {
      if (activeMode === 'wyr') {
          return <WouldYouRather appState={appState} setAppState={setAppState} />;
      }
      if (activeMode === 'captions') {
          return (
              <div className="flex flex-col items-center justify-center h-full text-slate-500 p-10 text-center">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4">
                      <Captions className="w-10 h-10 text-slate-400" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">AI Captions</h3>
                  <p>Auto-generate viral captions for your videos.</p>
                  <button className="mt-6 px-6 py-2 bg-slate-900 text-white rounded-full font-bold opacity-50 cursor-not-allowed">Coming Soon</button>
              </div>
          );
      }

      // Default: Fake Text Story Logic (Wizard Tabs)
      switch (appState.activeWizardTab) {
          case WizardTab.SCRIPT:
              return <FakeTextStory appState={appState} setAppState={setAppState} />;
          case WizardTab.THEME:
              return <ThemeSelector appState={appState} setAppState={setAppState} />;
          case WizardTab.BACKGROUND:
              return (
                <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm h-full overflow-y-auto">
                    <h2 className="text-2xl font-bold text-slate-900 mb-6">Gameplay Background</h2>
                    <p className="text-slate-500 mb-8">Choose high-retention gameplay footage or upload your own.</p>
                    
                    <div className="grid grid-cols-2 gap-6 mb-8">
                        {[
                            { id: 'minecraft', name: 'Minecraft Parkour', src: '/gameplay/Minecraft%20-%20lava.mp4', icon: 'fa-cube' },
                            { id: 'subway', name: 'Subway Surfers', src: '/gameplay/subway-surfers.mp4', icon: 'fa-train-subway' },
                            { id: 'gta', name: 'GTA V Ramp', src: '/gameplay/gta-v-car.mp4', icon: 'fa-car' },
                        ].map((opt) => (
                            <button
                                key={opt.id}
                                onClick={() => setAppState(prev => ({ ...prev, backgroundType: 'video', backgroundUrl: opt.src, backgroundColor: '#000000' }))}
                                className={`group relative aspect-video rounded-2xl overflow-hidden border-2 transition-all ${
                                    appState.backgroundUrl === opt.src 
                                    ? 'border-slate-900 shadow-xl scale-[1.02]' 
                                    : 'border-slate-100 hover:border-slate-300 hover:shadow-md'
                                }`}
                            >
                                {/* Placeholder / Thumbnail */}
                                <div className="absolute inset-0 bg-slate-100 flex items-center justify-center">
                                    <i className={`fa-solid ${opt.icon} text-4xl text-slate-300 group-hover:text-slate-400 transition-colors`}></i>
                                </div>
                                <video 
                                    src={opt.src} 
                                    className="absolute inset-0 w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                                    muted 
                                    loop 
                                    onMouseOver={e => e.currentTarget.play().catch(() => {})} 
                                    onMouseOut={e => { e.currentTarget.pause(); e.currentTarget.currentTime = 0; }}
                                />
                                <div className="absolute bottom-0 inset-x-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                                    <span className="text-white text-xs font-bold">{opt.name}</span>
                                </div>
                                {appState.backgroundUrl === opt.src && (
                                    <div className="absolute top-3 right-3 bg-white text-slate-900 rounded-full w-6 h-6 flex items-center justify-center shadow-sm">
                                        <i className="fa-solid fa-check text-xs"></i>
                                    </div>
                                )}
                            </button>
                        ))}

                        {/* Upload Option */}
                        <button 
                            onClick={() => document.getElementById('bg-upload')?.click()}
                            className={`group relative aspect-video rounded-2xl flex flex-col items-center justify-center gap-3 border-2 border-dashed transition-all ${
                                appState.backgroundType === 'image' || (appState.backgroundType === 'video' && !appState.backgroundUrl?.includes('/gameplay/'))
                                ? 'border-slate-900 bg-slate-50' 
                                : 'border-slate-200 hover:border-slate-400 hover:bg-slate-50'
                            }`}
                        >
                             <input 
                                 type="file" 
                                 id="bg-upload" 
                                 className="hidden" 
                                 accept="image/*,video/*"
                                 onChange={(e) => {
                                     const file = e.target.files?.[0];
                                     if (file) {
                                         const url = URL.createObjectURL(file);
                                         const type = file.type.startsWith('video') ? 'video' : 'image';
                                         setAppState(prev => ({ ...prev, backgroundType: type, backgroundUrl: url }));
                                     }
                                 }}
                             />
                             <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm text-slate-400 group-hover:text-slate-600 group-hover:scale-110 transition-all">
                                 <i className="fa-solid fa-cloud-arrow-up text-xl"></i>
                             </div>
                             <div className="text-center">
                                <span className="block text-sm font-bold text-slate-700">Upload Custom</span>
                                <span className="text-[10px] text-slate-400">Video or Image</span>
                             </div>
                        </button>
                    </div>
                </div>
              );
          case WizardTab.ADVANCED: {
              const clock = getClockComponents();
              return (
                  <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm h-full overflow-y-auto">
                      <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-full bg-slate-900 text-white flex items-center justify-center">
                              <i className="fa-solid fa-sliders"></i>
                          </div>
                          <div>
                              <h2 className="text-2xl font-bold text-slate-900">Advanced Settings</h2>
                              <p className="text-sm text-slate-500">Fine-tune your video appearance.</p>
                          </div>
                      </div>
                      
                      <div className="space-y-8 max-w-lg">
                          {/* Chat Scale */}
                          <div className="space-y-3">
                              <div className="flex justify-between">
                                  <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Chat Size</label>
                                  <span className="text-sm font-mono text-slate-500">{Math.round(appState.chatScale * 100)}%</span>
                              </div>
                              <input 
                                  type="range"
                                  min="0.5"
                                  max="1.5"
                                  step="0.05"
                                  value={appState.chatScale}
                                  onChange={(e) => setAppState(prev => ({ ...prev, chatScale: parseFloat(e.target.value) }))}
                                  className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-slate-900"
                              />
                              <p className="text-xs text-slate-400">Adjust the size of the chat interface relative to the screen.</p>
                          </div>

                          <div className="h-px bg-slate-100 w-full"></div>

                          {/* Clock Time Picker - PRO UI */}
                          <div className="space-y-4">
                              <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Clock Time</label>
                              
                              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-center justify-center gap-3">
                                  
                                  {/* Hour Input */}
                                  <div className="relative">
                                      <input 
                                        type="text"
                                        value={clock.hour}
                                        onChange={(e) => handleTimeInput('hour', e.target.value)}
                                        onBlur={() => handleTimeBlur('hour')}
                                        className="w-20 h-20 bg-white border border-slate-200 rounded-2xl text-4xl font-bold text-slate-900 text-center focus:ring-4 focus:ring-slate-100 focus:border-slate-900 outline-none transition-all shadow-sm"
                                        maxLength={10}
                                        placeholder="12"
                                      />
                                      <span className="absolute -bottom-6 left-0 right-0 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Hour</span>
                                  </div>

                                  <div className="text-3xl font-bold text-slate-300 pb-2 animate-pulse">:</div>

                                  {/* Minute Input */}
                                  <div className="relative">
                                      <input 
                                        ref={minuteInputRef}
                                        type="text"
                                        value={clock.minute}
                                        onChange={(e) => handleTimeInput('minute', e.target.value)}
                                        onBlur={() => handleTimeBlur('minute')}
                                        className="w-20 h-20 bg-white border border-slate-200 rounded-2xl text-4xl font-bold text-slate-900 text-center focus:ring-4 focus:ring-slate-100 focus:border-slate-900 outline-none transition-all shadow-sm"
                                        maxLength={10}
                                        placeholder="00"
                                      />
                                      <span className="absolute -bottom-6 left-0 right-0 text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">Min</span>
                                  </div>

                                  {/* AM/PM Toggle */}
                                  <div className="flex flex-col gap-2 ml-4">
                                      <button 
                                          onClick={() => setPeriod('AM')}
                                          className={`w-16 h-9 rounded-xl text-xs font-bold transition-all flex items-center justify-center ${
                                              clock.period === 'AM' 
                                              ? 'bg-slate-900 text-white shadow-md' 
                                              : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900 hover:border-slate-300'
                                          }`}
                                      >
                                          AM
                                      </button>
                                      <button 
                                          onClick={() => setPeriod('PM')}
                                          className={`w-16 h-9 rounded-xl text-xs font-bold transition-all flex items-center justify-center ${
                                              clock.period === 'PM' 
                                              ? 'bg-slate-900 text-white shadow-md' 
                                              : 'bg-white border border-slate-200 text-slate-400 hover:text-slate-900 hover:border-slate-300'
                                          }`}
                                      >
                                          PM
                                      </button>
                                  </div>

                              </div>
                              <p className="text-xs text-slate-400 text-center pt-4">Enter time to display on the preview header (12-hour format).</p>
                          </div>

                          <div className="h-px bg-slate-100 w-full"></div>

                          {/* Notification Count */}
                          <div className="space-y-3">
                              <label className="text-sm font-bold text-slate-700 uppercase tracking-wide">Unread Messages</label>
                              <div className="flex items-center gap-4">
                                  <div className="w-16 h-16 flex items-center justify-center bg-slate-50 rounded-xl border border-slate-200 shrink-0">
                                      <div className="bg-[#007AFF] px-2 h-6 min-w-[24px] rounded-full flex items-center justify-center text-white text-xs font-bold shadow-sm">
                                          {appState.notificationCount}
                                      </div>
                                  </div>
                                  <div className="flex-1">
                                      <input 
                                          type="number"
                                          min="0"
                                          max="999"
                                          value={appState.notificationCount}
                                          onChange={(e) => setAppState(prev => ({ ...prev, notificationCount: parseInt(e.target.value) || 0 }))}
                                          className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-slate-500 outline-none font-medium text-slate-800"
                                      />
                                  </div>
                              </div>
                              <p className="text-xs text-slate-400">Badge number shown in the back button.</p>
                          </div>
                      </div>
                  </div>
              );
          }
          default:
              return null;
      }
  };

  // --- MENU VIEW (Initial State) ---
  if (activeMode === 'menu' && !isLoading) {
    return (
        <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="h-full w-full bg-[#F5F5F7] flex flex-col items-center justify-center p-8 overflow-hidden"
        >
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
            
            <div className="text-center mb-16 relative z-10">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/50 border border-white/60 shadow-sm backdrop-blur-xl mb-6">
                    <Film className="w-4 h-4 text-slate-600" />
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-widest">Creator Studio</span>
                </div>
                <h1 className="text-5xl md:text-6xl font-medium text-slate-900 mb-4 tracking-tight">
                    Create <span className="bg-gradient-to-br from-indigo-500 to-purple-600 bg-clip-text text-transparent">Viral Shorts.</span>
                </h1>
                <p className="text-slate-500 text-lg md:text-xl font-medium tracking-tight">Select a tool to get started.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl w-full px-4 relative z-10">
                {/* 1. Fake Text Story */}
                <button 
                    onClick={() => handleModeSelect('fake-text')}
                    className="group relative bg-white/60 hover:bg-white/80 backdrop-blur-xl p-8 rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-500 border border-white/50 ring-1 ring-black/5 flex flex-col items-center text-center overflow-hidden hover:-translate-y-2"
                >
                    <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-purple-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                    
                    <div className="w-20 h-20 bg-white rounded-2xl flex items-center justify-center mb-8 shadow-[0_8px_30px_rgb(0,0,0,0.04)] group-hover:scale-110 transition-transform duration-500 relative z-10 border border-slate-100">
                        <MessageSquare className="w-10 h-10 text-indigo-500" strokeWidth={1.5} />
                    </div>
                    
                    <h3 className="text-xl font-semibold text-slate-900 mb-3 relative z-10">Fake Text Story</h3>
                    <p className="text-slate-500 text-sm leading-relaxed relative z-10 font-medium">Create realistic chat animations between two people.</p>
                    
                    <div className="mt-8 flex items-center gap-2 text-indigo-600 text-sm font-bold opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300">
                        Open Editor <i className="fa-solid fa-arrow-right"></i>
                    </div>
                </button>

                {/* 2. Would You Rather */}
                <button 
                    disabled
                    className="group relative bg-white/40 backdrop-blur-md p-8 rounded-[2rem] border border-white/50 ring-1 ring-black/5 flex flex-col items-center text-center opacity-60 cursor-not-allowed grayscale-[0.5] hover:grayscale-0 transition-all duration-500"
                >
                    <div className="w-20 h-20 bg-white/50 rounded-2xl flex items-center justify-center mb-8 shadow-sm border border-slate-100/50">
                        <SplitSquareHorizontal className="w-10 h-10 text-slate-400" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 mb-3">Would You Rather</h3>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">Generate 'Would You Rather' split screen scenarios.</p>
                    
                    <div className="mt-8 px-4 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider rounded-full">
                        Coming Soon
                    </div>
                </button>

                {/* 3. AI Captions */}
                <button 
                    disabled
                    className="group relative bg-white/40 backdrop-blur-md p-8 rounded-[2rem] border border-white/50 ring-1 ring-black/5 flex flex-col items-center text-center opacity-60 cursor-not-allowed grayscale-[0.5] hover:grayscale-0 transition-all duration-500"
                >
                    <div className="w-20 h-20 bg-white/50 rounded-2xl flex items-center justify-center mb-8 shadow-sm border border-slate-100/50">
                        <Captions className="w-10 h-10 text-slate-400" strokeWidth={1.5} />
                    </div>
                    <h3 className="text-xl font-semibold text-slate-800 mb-3">AI Captions</h3>
                    <p className="text-slate-400 text-sm leading-relaxed font-medium">Auto-generate engaging captions for any video.</p>
                    
                    <div className="mt-8 px-4 py-1.5 bg-slate-100 text-slate-500 text-[10px] font-bold uppercase tracking-wider rounded-full">
                        Coming Soon
                    </div>
                </button>
            </div>
            
            {/* Ambient Background Gradient */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-indigo-300/20 rounded-full blur-[120px] pointer-events-none -z-0 opacity-50"></div>
        </motion.div>
    );
  }

  // --- TOOL VIEW (Fake Text Story) ---
  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full w-full bg-[#F8FAFC] text-slate-800 font-sans flex flex-col overflow-hidden relative"
    >
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />
      
      {/* Loading Overlay (Absolute on top of content) */}
      {isLoading && (
          <div className="absolute inset-0 z-[100] bg-[#F5F5F7] flex flex-col items-center justify-center p-8">
              <div className="relative w-24 h-24 mb-8">
                  {/* Outer static ring - faint */}
                  <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                  
                  {/* Process Circle - drawing around */}
                  <svg className="absolute inset-0 w-full h-full -rotate-90">
                      <motion.circle 
                        cx="48" 
                        cy="48" 
                        r="44" 
                        fill="none" 
                        stroke="#0f172a" 
                        strokeWidth="4" 
                        strokeLinecap="round"
                        initial={{ pathLength: 0 }}
                        animate={{ pathLength: 1 }}
                        transition={{ duration: 5, ease: "easeInOut" }}
                      />
                  </svg>
                  
                  {/* Icon */}
                  <div className="absolute inset-0 flex items-center justify-center">
                      <Film className="w-8 h-8 text-slate-900 animate-pulse" />
                  </div>
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Setting up Studio...</h2>
              <p className="text-slate-500 font-medium">Loading assets and initializing engines.</p>
          </div>
      )}

      {/* Top Header - Navigation & Breadcrumb */}
      <header className="px-8 py-4 flex items-center justify-between shrink-0 bg-white/80 backdrop-blur-md border-b border-slate-200/60 z-20 sticky top-0">
          <div className="flex items-center gap-4">
              <button 
                  onClick={() => setActiveMode('menu')}
                  className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors"
              >
                  <ArrowLeft className="w-5 h-5" />
              </button>
              <div className="flex flex-col">
                  <h2 className="text-lg font-bold text-slate-900 leading-none">Fake Text Story</h2>
                  <span className="text-xs text-slate-500 font-medium">Editor Mode</span>
              </div>
          </div>
      </header>

      {/* Main Layout - Increased Bottom Padding for Dock */}
      <main className="flex-1 max-w-[1600px] w-full mx-auto px-8 md:px-20 pb-40 min-h-0 pt-12">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 h-full">
                
                {/* Left Column: Editor (Scrollable) */}
                <div className="lg:col-span-7 flex flex-col gap-4 h-full min-h-0">
                     {/* Dynamic Content Area - Scrollable */}
                     <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                        {renderContent()}
                     </div>
                    
                    {/* Bottom Wizard Navigation - Fixed at bottom of column (Only for Fake Text Mode) */}
                    {activeMode === 'fake-text' && (
                        <div className="bg-white rounded-2xl border border-slate-200 p-3 flex flex-wrap items-center justify-between gap-4 shadow-sm shrink-0 mb-4 sticky bottom-0 z-10">
                            <div className="flex gap-2 overflow-x-auto no-scrollbar">
                                <button 
                                    onClick={() => handleTabChange(WizardTab.SCRIPT)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${appState.activeWizardTab === WizardTab.SCRIPT ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    <i className="fa-solid fa-align-left w-4"></i>
                                    Script
                                    {appState.activeWizardTab === WizardTab.SCRIPT && <i className="fa-solid fa-chevron-right text-[10px] ml-1 opacity-50"></i>}
                                </button>
                                <button 
                                    onClick={() => handleTabChange(WizardTab.THEME)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${appState.activeWizardTab === WizardTab.THEME ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    <i className="fa-solid fa-palette w-4"></i>
                                    Theme
                                    {appState.activeWizardTab === WizardTab.THEME && <i className="fa-solid fa-chevron-right text-[10px] ml-1 opacity-50"></i>}
                                </button>
                                <button 
                                    onClick={() => handleTabChange(WizardTab.BACKGROUND)}
                                    className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-all ${appState.activeWizardTab === WizardTab.BACKGROUND ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20' : 'text-slate-500 hover:bg-slate-50'}`}
                                >
                                    <i className="fa-solid fa-gamepad w-4"></i>
                                    Gameplay
                                </button>
                            </div>
                            
                            <div className="h-6 w-px bg-slate-200 mx-2"></div>

                            <button 
                                onClick={() => handleTabChange(WizardTab.ADVANCED)}
                                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all ${appState.activeWizardTab === WizardTab.ADVANCED ? 'bg-slate-100 text-slate-900' : 'text-slate-400 hover:text-slate-600'}`}
                            >
                                <i className="fa-solid fa-gear"></i>
                                Settings
                            </button>
                        </div>
                    )}
                </div>

                {/* Right Column: Preview (Fit to Height) */}
                <div className="lg:col-span-5 flex flex-col items-center h-full min-h-0 overflow-hidden pt-4 bg-slate-100/50 rounded-3xl border border-slate-200/50 mb-4">
                     <PhonePreview appState={appState} setAppState={setAppState} />
                </div>

            </div>
      </main>
    </motion.div>
  );
}
