import React, { useEffect, useRef, useState, useMemo } from 'react';
import { ShortsAppState, ThemeType, ShortsMessage } from './types';
import { createPortal } from 'react-dom';
import { SFX_OPTIONS } from './constants';
// We rely on window.html2canvas from CDN or global scope, or imported if using npm
import html2canvas from 'html2canvas';

interface PhonePreviewProps {
    appState: ShortsAppState;
    setAppState?: React.Dispatch<React.SetStateAction<ShortsAppState>>;
}

const MESSAGE_DURATION = 3;
const REF_WIDTH = 375;
const REF_HEIGHT = 667;
const RESERVED_HEIGHT = 160;
const AVAILABLE_VERTICAL_SPACE = REF_HEIGHT - RESERVED_HEIGHT;

const PhonePreview: React.FC<PhonePreviewProps> = ({ appState }) => {
    const { story, backgroundColor, selectedTheme, chatScale, clockTime, notificationCount } = appState;

    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [isExporting, setIsExporting] = useState(false);
    const [exportProgress, setExportProgress] = useState(0);
    const [scale, setScale] = useState(1);
    const [isFullscreen, setIsFullscreen] = useState(false);
    const [isExportSuccess, setIsExportSuccess] = useState(false);

    const [showControls, setShowControls] = useState(true);
    const controlsTimeoutRef = useRef<number | null>(null);

    const contentRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const captureRef = useRef<HTMLDivElement>(null);
    const bgVideoRef = useRef<HTMLVideoElement>(null); // Ref for Background Video

    const currentAudioRef = useRef<HTMLAudioElement | null>(null);
    const lastPlayedMsgIndex = useRef<number>(-1);
    const audioTimerRef = useRef<number | null>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const activeSourceNodesRef = useRef<AudioBufferSourceNode[]>([]);

    const totalDuration = Math.max(story.messages.length * MESSAGE_DURATION, 1);
    const currentMsgIndex = Math.floor(currentTime / MESSAGE_DURATION);

    useEffect(() => {
        if (!audioContextRef.current) {
            audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
        }
        return () => {
            audioContextRef.current?.close();
            audioContextRef.current = null;
        };
    }, []);

    const resetControlsTimeout = () => {
        setShowControls(true);
        if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
        if (isPlaying && !isExporting) {
            controlsTimeoutRef.current = window.setTimeout(() => {
                setShowControls(false);
            }, 1500);
        }
    };

    useEffect(() => {
        resetControlsTimeout();
        return () => {
            if (controlsTimeoutRef.current) window.clearTimeout(controlsTimeoutRef.current);
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPlaying]);

    const handleMouseMove = () => {
        resetControlsTimeout();
    };

    const handleMouseLeave = () => {
        if (isPlaying && !isExporting) {
            setShowControls(false);
        }
    };

    const stopAllAudio = () => {
        if (currentAudioRef.current) {
            currentAudioRef.current.pause();
            currentAudioRef.current.currentTime = 0;
        }
        activeSourceNodesRef.current.forEach(node => {
            try { node.stop(); } catch { /* ignore */ }
        });
        activeSourceNodesRef.current = [];

        if (audioTimerRef.current) {
            window.clearTimeout(audioTimerRef.current);
            audioTimerRef.current = null;
        }
    };

    // --- AUDIO LOGIC (LIVE PREVIEW) ---
    useEffect(() => {
        if (currentMsgIndex !== lastPlayedMsgIndex.current) {
            lastPlayedMsgIndex.current = currentMsgIndex;

            const msg = story.messages[currentMsgIndex];

            if (audioTimerRef.current) {
                window.clearTimeout(audioTimerRef.current);
                audioTimerRef.current = null;
            }

            if (msg && msg.sfx && isPlaying && !isExporting) {
                const sfxData = SFX_OPTIONS.find(s => s.name === msg.sfx);
                if (sfxData) {
                    const delay = msg.sfxTiming === 'after' ? 700 : 0;

                    const playSound = async () => {
                        const ctx = audioContextRef.current;
                        if (!ctx) return;
                        if (ctx.state === 'suspended') await ctx.resume();

                        stopAllAudio();

                        try {
                            const response = await fetch(sfxData.src, { mode: 'cors' });
                            const arrayBuffer = await response.arrayBuffer();
                            const audioBuffer = await ctx.decodeAudioData(arrayBuffer);

                            const source = ctx.createBufferSource();
                            const gainNode = ctx.createGain();

                            source.buffer = audioBuffer;

                            const speed = msg.sfxSpeed || 1;
                            source.playbackRate.value = speed;

                            const volume = msg.sfxVolume !== undefined ? msg.sfxVolume : 1;

                            const trimStart = Math.max(0, msg.sfxTrimStart || 0);
                            const trimEnd = (msg.sfxTrimEnd && msg.sfxTrimEnd > 0) ? Math.min(audioBuffer.duration, msg.sfxTrimEnd) : audioBuffer.duration;

                            const playDurationBuffer = Math.max(0, trimEnd - trimStart);
                            const playDurationReal = playDurationBuffer / speed;

                            const now = ctx.currentTime;
                            const fadeIn = msg.sfxFadeIn || 0;
                            const fadeOut = msg.sfxFadeOut || 0;

                            gainNode.gain.setValueAtTime(0, now);

                            // Fade In
                            if (fadeIn > 0) {
                                gainNode.gain.linearRampToValueAtTime(volume, now + Math.min(fadeIn, playDurationReal));
                            } else {
                                gainNode.gain.setValueAtTime(volume, now);
                            }

                            // Fade Out
                            if (fadeOut > 0) {
                                const fadeOutStart = now + Math.max(0, playDurationReal - fadeOut);
                                gainNode.gain.setValueAtTime(volume, fadeOutStart);
                                gainNode.gain.linearRampToValueAtTime(0, now + playDurationReal);
                            } else {
                                // Clean cut to avoid click
                                gainNode.gain.setValueAtTime(volume, now + playDurationReal - 0.01);
                                gainNode.gain.linearRampToValueAtTime(0, now + playDurationReal);
                            }

                            source.connect(gainNode);
                            gainNode.connect(ctx.destination);

                            source.start(now, trimStart, playDurationBuffer);
                            activeSourceNodesRef.current.push(source);

                            source.onended = () => {
                                activeSourceNodesRef.current = activeSourceNodesRef.current.filter(n => n !== source);
                            };

                        } catch (e) {
                            console.error("Advanced Audio Playback failed", e);
                        }
                    };

                    if (delay > 0) {
                        audioTimerRef.current = window.setTimeout(playSound, delay);
                    } else {
                        playSound();
                    }
                }
            }
        }
    }, [currentMsgIndex, isPlaying, story.messages, isExporting]);

    useEffect(() => {
        if (!isPlaying) {
            lastPlayedMsgIndex.current = -1;
            stopAllAudio();
        }

        // Sync Background Video
        if (bgVideoRef.current) {
            if (isPlaying && !isExporting) {
                bgVideoRef.current.play().catch(e => console.log("Video Play Error", e));
            } else {
                bgVideoRef.current.pause();
            }
        }
    }, [isPlaying, isExporting]);

    useEffect(() => {
        // Seek video to match time
        if (bgVideoRef.current && !isPlaying) {
            bgVideoRef.current.currentTime = currentTime % (bgVideoRef.current.duration || 1);
        }
    }, [currentTime, isPlaying]);

    const pages = useMemo(() => {
        const p: ShortsMessage[][] = [];
        let currentPage: ShortsMessage[] = [];
        let currentHeight = 0;
        const effectiveMaxHeight = AVAILABLE_VERTICAL_SPACE / chatScale;

        story.messages.forEach((msg) => {
            const estimatedLines = Math.ceil(msg.text.length / 30) || 1;
            const msgHeight = 45 + (estimatedLines * 24) + 8;

            if (currentHeight + msgHeight > effectiveMaxHeight) {
                p.push(currentPage);
                currentPage = [];
                currentHeight = 0;
            }
            currentPage.push(msg);
            currentHeight += msgHeight;
        });
        if (currentPage.length > 0) p.push(currentPage);
        return p;
    }, [story.messages, chatScale]);

    let msgCount = 0;
    let activePageIndex = 0;
    let activePageMessages: ShortsMessage[] = [];
    let visibleMessagesInPage: ShortsMessage[] = [];

    for (let i = 0; i < pages.length; i++) {
        if (currentMsgIndex < msgCount + pages[i].length) {
            activePageIndex = i;
            activePageMessages = pages[i];
            const offsetInPage = currentMsgIndex - msgCount;
            visibleMessagesInPage = activePageMessages.slice(0, offsetInPage + 1);
            break;
        }
        msgCount += pages[i].length;
    }

    if (currentMsgIndex >= story.messages.length) {
        activePageIndex = pages.length - 1;
        visibleMessagesInPage = pages[activePageIndex] || [];
    }

    const handleResize = () => {
        if (wrapperRef.current) {
            const isFull = !!document.fullscreenElement;
            const availableHeight = wrapperRef.current.offsetHeight;
            const availableWidth = wrapperRef.current.offsetWidth;

            const paddingX = isFull ? 0 : 20;
            const paddingY = isFull ? 0 : 20;

            const scaleHeight = (availableHeight - paddingY) / REF_HEIGHT;
            const scaleWidth = (availableWidth - paddingX) / REF_WIDTH;

            const newScale = Math.min(scaleHeight, scaleWidth);
            setScale(newScale);
            setIsFullscreen(isFull);
        }
    };

    useEffect(() => {
        window.addEventListener('resize', handleResize);
        document.addEventListener('fullscreenchange', handleResize);
        handleResize();
        setTimeout(handleResize, 100);
        return () => {
            window.removeEventListener('resize', handleResize);
            document.removeEventListener('fullscreenchange', handleResize);
        };
    }, []);

    useEffect(() => {
        let animationFrame: number;
        let lastTime = performance.now();

        const animate = (time: number) => {
            if (!isPlaying) return;
            const deltaTime = (time - lastTime) / 1000;
            lastTime = time;

            setCurrentTime(prev => {
                const next = prev + deltaTime;
                if (next >= totalDuration) {
                    setIsPlaying(false);
                    return totalDuration;
                }
                return next;
            });

            animationFrame = requestAnimationFrame(animate);
        };

        if (isPlaying) {
            if (currentTime >= totalDuration) setCurrentTime(0);
            lastTime = performance.now();
            animationFrame = requestAnimationFrame(animate);
        }
        return () => cancelAnimationFrame(animationFrame);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isPlaying, totalDuration]);

    const handleExport = async () => {
        if (isExporting || !html2canvas) {
            if (!html2canvas) alert("Export library not loaded. Please refresh.");
            return;
        }

        // --- GUARANTEED FRAME-BY-FRAME PIPELINE ---
        setIsPlaying(false);
        setIsExporting(true);
        setExportProgress(0);

        const fps = 30;
        const totalFrames = Math.ceil(totalDuration * fps);
        const sessionId = Date.now().toString();

        const width = 720;
        const height = 1278;

        // Setup Canvas (Off-screen but appended for safety)
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        canvas.style.position = 'fixed';
        canvas.style.top = '-10000px';
        canvas.style.visibility = 'hidden';
        document.body.appendChild(canvas);

        const ctx = canvas.getContext('2d', { alpha: false });
        if (!ctx) {
            document.body.removeChild(canvas);
            return;
        }

        // Setup Audio mixing
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const dest = audioCtx.createMediaStreamDestination();
        const sfxBuffers: { [key: string]: AudioBuffer } = {};

        // Preload SFX
        for (const msg of story.messages) {
            if (msg.sfx && !sfxBuffers[msg.sfx]) {
                const sfxData = SFX_OPTIONS.find(s => s.name === msg.sfx);
                if (sfxData) {
                    try {
                        const resp = await fetch(sfxData.src, { mode: 'cors' });
                        const arrayBuffer = await resp.arrayBuffer();
                        const audioBuffer = await audioCtx.decodeAudioData(arrayBuffer);
                        sfxBuffers[msg.sfx] = audioBuffer;
                    } catch (e) {
                        // ignore missing sfx
                    }
                }
            }
        }

        // Start Audio Recorder (WebM Audio is robust)
        const audioRecorder = new MediaRecorder(dest.stream, { mimeType: 'audio/webm' });
        const audioChunks: Blob[] = [];
        audioRecorder.ondataavailable = e => { if (e.data.size > 0) audioChunks.push(e.data); };
        audioRecorder.start();

        // Helper: Draw Video Frame
        const drawVideoFrame = (vid: HTMLVideoElement, time: number) => {
            if (vid.duration) vid.currentTime = time % vid.duration;
            const vRatio = vid.videoWidth / vid.videoHeight;
            const cRatio = width / height;
            let drawW, drawH, drawX, drawY;
            if (vRatio > cRatio) {
                drawH = height; drawW = height * vRatio; drawX = (width - drawW) / 2; drawY = 0;
            } else {
                drawW = width; drawH = width / vRatio; drawX = 0; drawY = (height - drawH) / 2;
            }
            ctx.drawImage(vid, drawX, drawY, drawW, drawH);
        };

        try {
            let lastMsgIndexForExport = -1;
            const triggeredSounds = new Set<string>();

            // --- FRAME LOOP ---
            for (let frame = 0; frame <= totalFrames; frame++) {
                const time = frame / fps;
                setCurrentTime(time);

                const msgIndex = Math.floor(time / MESSAGE_DURATION);

                // Audio Trigger Logic
                if (msgIndex !== lastMsgIndexForExport) {
                    lastMsgIndexForExport = msgIndex;
                }

                const msg = story.messages[msgIndex];
                if (msg && msg.sfx && sfxBuffers[msg.sfx]) {
                    const msgStartTime = msgIndex * MESSAGE_DURATION;
                    const delay = msg.sfxTiming === 'after' ? 0.7 : 0;
                    const triggerTime = msgStartTime + delay;

                    if (!triggeredSounds.has(msg.id) && time >= triggerTime && time < triggerTime + (1.0 / fps)) {
                        triggeredSounds.add(msg.id);
                        const source = audioCtx.createBufferSource();
                        const gain = audioCtx.createGain();
                        source.buffer = sfxBuffers[msg.sfx];
                        source.playbackRate.value = msg.sfxSpeed || 1;
                        gain.gain.value = msg.sfxVolume !== undefined ? msg.sfxVolume : 1;
                        source.connect(gain);
                        gain.connect(dest);
                        source.start(audioCtx.currentTime);
                    }
                }

                // 1. Draw Base (Ensure Opaque)
                ctx.fillStyle = '#000000';
                ctx.fillRect(0, 0, width, height);

                // 2. Draw Background
                if (appState.backgroundType === 'video' && bgVideoRef.current) {
                    const vid = bgVideoRef.current;
                    // Robust Video Seek
                    if (vid.duration) {
                        vid.currentTime = time % vid.duration;
                        // Small wait for video to actually seek/render frame
                        await new Promise(r => setTimeout(r, 20));
                    }
                    drawVideoFrame(vid, time);
                } else {
                    // Static Background
                    if (appState.backgroundUrl && appState.backgroundType === 'image') {
                        // For images we rely on the DOM img being captured or drawing it manually
                        // Since html2canvas captures img tags well, we might leave it to that,
                        // BUT drawing it manually ensures it's behind the UI.
                        // However, solving the 'img' access from here is hard without a ref.
                        // Fallback: The img is in the DOM (z-0), html2canvas will capture it.
                        // BUT duplicate capture might occur.
                        // Currently: img is in captureRef.
                        // Optimization: Let html2canvas handle image/color backgrounds naturally if they are in DOM.
                        // EXCEPT: The user complained about white/messed up.
                        // Safest: Use the DOM capture for everything except VIDEO.
                    } else if (backgroundColor) {
                        ctx.fillStyle = backgroundColor;
                        ctx.fillRect(0, 0, width, height);
                    }
                }

                // 3. Capture UI (Transparent on top)
                if (captureRef.current) {
                    const captured = await html2canvas(captureRef.current, {
                        scale: 1.92,
                        backgroundColor: null, // CRITICAL: Transparent so background shows through
                        logging: false,
                        useCORS: true,
                        allowTaint: true,
                        imageTimeout: 0, // Wait for images
                        ignoreElements: (el: Element) => el.tagName === 'VIDEO', // We drew video manually
                        // CRITICAL: Enforce strict viewport to match Phone logical size
                        // This prevents internal responsive logic from scrambling the UI during capture
                        width: 375,
                        height: 667,
                        windowWidth: 375,
                        windowHeight: 667,
                        x: 0,
                        y: 0,
                        scrollX: 0,
                        scrollY: 0
                    } as any);
                    ctx.drawImage(captured, 0, 0, width, height);
                }

                // SAVE FRAME
                const dataUrl = canvas.toDataURL('image/png');
                if ((window as any).electronAPI && (window as any).electronAPI.saveFrame) {
                    await (window as any).electronAPI.saveFrame({ sessionId, index: frame, data: dataUrl });
                }

                setExportProgress(Math.round((frame / totalFrames) * 100));
            }

            // Finish Audio
            audioRecorder.stop();
            await new Promise(r => audioRecorder.onstop = r);
            const audioBlob = new Blob(audioChunks, { type: 'audio/webm' });
            const audioBuf = await audioBlob.arrayBuffer();

            // Save Audio
            if ((window as any).electronAPI && (window as any).electronAPI.saveAudio) {
                await (window as any).electronAPI.saveAudio({ sessionId, buffer: audioBuf });
            }

            // Render Final
            if ((window as any).electronAPI && (window as any).electronAPI.renderVideo) {
                const result = await (window as any).electronAPI.renderVideo({ sessionId, fps });
                if (result.success) {
                    setIsExportSuccess(true);
                } else if (result.message !== 'Cancelled') {
                    alert("Render Error: " + result.error);
                }
            }

        } catch (e) {
            console.error("Frame Export Error", e);
            alert("Export failed: " + e);
        } finally {
            try { document.body.removeChild(canvas); } catch { }
            audioCtx.close();
            setIsExporting(false);
            setCurrentTime(0);
        }
    };

    const toggleFullscreen = () => {
        if (!wrapperRef.current) return;
        if (!document.fullscreenElement) {
            wrapperRef.current.requestFullscreen().catch(err => console.error(err));
        } else {
            document.exitFullscreen();
        }
    };

    const getThemeStyles = () => {
        switch (selectedTheme) {
            case ThemeType.WHATSAPP_LIGHT:
                return {
                    bg: 'bg-[#E5DDD5]',
                    header: 'bg-[#F0F2F5]',
                    headerText: 'text-black',
                    headerSubText: 'text-slate-500',
                    bubbleMe: 'bg-[#DCF8C6] text-black rounded-[8px] rounded-tr-none',
                    bubbleThem: 'bg-white text-black rounded-[8px] rounded-tl-none',
                    bgPattern: true,
                    type: 'whatsapp'
                };
            case ThemeType.WHATSAPP_DARK:
                return {
                    bg: 'bg-[#0B141A]',
                    header: 'bg-[#202C33]',
                    headerText: 'text-white',
                    headerSubText: 'text-slate-400',
                    bubbleMe: 'bg-[#005C4B] text-white rounded-[8px] rounded-tr-none',
                    bubbleThem: 'bg-[#202C33] text-white rounded-[8px] rounded-tl-none',
                    bgPattern: true,
                    type: 'whatsapp'
                };
            case ThemeType.IOS_DARK:
                return {
                    bg: 'bg-black',
                    header: 'bg-[#1c1c1e]/90 backdrop-blur-xl',
                    headerText: 'text-white',
                    headerSubText: 'text-white',
                    bubbleMe: 'bg-[#007AFF] text-white rounded-[20px] rounded-br-[5px]',
                    bubbleThem: 'bg-[#262626] text-white rounded-[20px] rounded-bl-[5px]',
                    bgPattern: false,
                    type: 'ios'
                };
            case ThemeType.IOS_LIGHT:
            default:
                return {
                    bg: 'bg-white',
                    header: 'bg-white/90 backdrop-blur-xl',
                    headerText: 'text-black',
                    headerSubText: 'text-[#8E8E93]',
                    bubbleMe: 'bg-[#007AFF] text-white rounded-[20px] rounded-br-[5px]',
                    bubbleThem: 'bg-[#E9E9EB] text-black rounded-[20px] rounded-bl-[5px]',
                    bgPattern: false,
                    type: 'ios'
                };
        }
    };

    const themeStyles = getThemeStyles();

    const formatTime = (t: number) => {
        const mins = Math.floor(t / 60);
        const secs = Math.floor(t % 60).toString().padStart(2, '0');
        return `${mins}:${secs}`;
    };



    return (
        <div
            ref={wrapperRef}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className={`w-full h-full flex flex-col items-center justify-center relative transition-colors duration-300 ${isFullscreen ? 'bg-black' : 'bg-transparent'
                }`}
        >
            {!isFullscreen && (
                <button
                    onClick={handleExport}
                    className="absolute top-4 right-4 z-50 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg transition-transform hover:scale-105 flex items-center gap-2"
                >
                    <i className="fa-solid fa-share-from-square"></i> Export
                </button>
            )}

            <div
                style={{
                    width: REF_WIDTH,
                    height: REF_HEIGHT,
                    transform: `scale(${scale})`,
                    marginTop: isFullscreen ? '0' : '0',
                }}
                ref={containerRef}
                className="relative rounded-[40px] overflow-hidden shadow-2xl shrink-0 group select-none"
            >
                <div ref={captureRef} className="absolute inset-0 w-full h-full overflow-hidden bg-transparent">
                    {/* Background Rendering */}
                    <div className="absolute inset-0 z-0">
                        {appState.backgroundType === 'video' && appState.backgroundUrl ? (
                            <video
                                ref={bgVideoRef}
                                src={appState.backgroundUrl}
                                className="w-full h-full object-cover"
                                loop
                                muted
                                playsInline
                            />
                        ) : appState.backgroundType === 'image' && appState.backgroundUrl ? (
                            <img
                                src={appState.backgroundUrl}
                                className="w-full h-full object-cover"
                                alt="Background"
                            />
                        ) : (
                            <div className="w-full h-full" style={{ backgroundColor: backgroundColor }}></div>
                        )}
                    </div>

                    <div
                        className="absolute inset-x-0 top-[15%] z-10 flex flex-col items-center px-4 transition-all duration-300 origin-top"
                        style={{ transform: `scale(${chatScale})` }}
                    >
                        <div
                            className={`w-full ${themeStyles.bg} rounded-[32px] overflow-hidden flex flex-col shadow-2xl transition-all duration-500 ease-[cubic-bezier(0.25,0.8,0.25,1)] relative`}
                        >
                            {themeStyles.bgPattern && (
                                <div className="absolute inset-0 opacity-10 pointer-events-none"
                                    style={{ backgroundImage: 'radial-gradient(circle, currentColor 1px, transparent 1px)', backgroundSize: '15px 15px', color: themeStyles.bg.includes('dark') || themeStyles.bg.includes('black') ? 'white' : 'black' }}>
                                </div>
                            )}

                            {themeStyles.type === 'ios' && (
                                <div className={`px-4 pt-4 pb-3 ${themeStyles.header} rounded-t-[32px] relative h-14 flex items-center shrink-0 z-20`}>
                                    <div className="absolute left-4 flex items-center gap-0.5 z-30">
                                        <i className="fa-solid fa-chevron-left text-[22px] text-[#007AFF]"></i>
                                        {notificationCount > 0 && (
                                            <div className="bg-[#007AFF] h-5 min-w-[24px] px-1.5 rounded-full flex items-center justify-center">
                                                <span className="text-white text-[10px] font-bold">{notificationCount}</span>
                                            </div>
                                        )}
                                    </div>

                                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center justify-center z-20">
                                        <div className="w-10 h-10 rounded-full bg-[#8E8E93] flex items-center justify-center overflow-hidden mb-0.5 relative">
                                            {story.contactImage ? (
                                                <img src={story.contactImage} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <span className="text-white text-base font-medium">{story.contactName.charAt(0).toUpperCase()}</span>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-0.5">
                                            <span className={`text-[11px] font-semibold leading-none ${themeStyles.headerText}`}>{story.contactName}</span>
                                            <i className={`fa-solid fa-chevron-right text-[9px] opacity-40 ${themeStyles.headerSubText}`}></i>
                                        </div>
                                    </div>

                                    <div className="absolute right-4 z-30">
                                        <i className="fa-solid fa-video text-[19px] text-[#007AFF]"></i>
                                    </div>
                                </div>
                            )}

                            {themeStyles.type === 'whatsapp' && (
                                <div className={`px-4 py-3 ${themeStyles.header} rounded-t-[32px] flex items-center justify-between shrink-0 z-20`}>
                                    <div className="flex items-center gap-3">
                                        <i className={`fa-solid fa-arrow-left text-xl ${themeStyles.headerText}`}></i>
                                        <div className="w-9 h-9 rounded-full bg-slate-400 overflow-hidden">
                                            {story.contactImage ? (
                                                <img src={story.contactImage} alt="" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full flex items-center justify-center bg-gray-400 text-white">
                                                    {story.contactName.charAt(0)}
                                                </div>
                                            )}
                                        </div>
                                        <div className="flex flex-col">
                                            <span className={`text-sm font-bold leading-tight ${themeStyles.headerText}`}>{story.contactName}</span>
                                            <span className={`text-[10px] ${themeStyles.headerSubText}`}>Online</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-5">
                                        <i className={`fa-solid fa-video text-lg ${themeStyles.headerText}`}></i>
                                        <i className={`fa-solid fa-phone text-lg ${themeStyles.headerText}`}></i>
                                    </div>
                                </div>
                            )}

                            <div
                                ref={contentRef}
                                className="px-4 pb-6 pt-4 space-y-2 flex flex-col transition-all duration-300 z-10"
                            >
                                {themeStyles.type === 'ios' && (
                                    <div className="text-center mb-2 animate-in fade-in duration-500">
                                        <span className="text-[10px] font-medium text-[#8E8E93]">Today {clockTime}</span>
                                    </div>
                                )}

                                {visibleMessagesInPage.map((msg) => (
                                    <div
                                        key={msg.id}
                                        className={`flex flex-col max-w-[70%] ${msg.sender === 'me' ? 'self-end items-end' : 'self-start items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}
                                    >
                                        <div
                                            className={`px-3.5 py-1.5 text-[15px] leading-snug antialiased shadow-sm relative break-words ${msg.sender === 'me'
                                                ? themeStyles.bubbleMe
                                                : themeStyles.bubbleThem
                                                }`}
                                        >
                                            {msg.text}
                                            {selectedTheme.includes('WHATSAPP') && (
                                                <div className="float-right ml-2 mt-1 flex items-center gap-1">
                                                    <span className="text-[9px] opacity-60">10:00</span>
                                                    {msg.sender === 'me' && <i className="fa-solid fa-check-double text-blue-400 text-[9px]"></i>}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                ))}
                                <div className="h-1"></div>
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    className={`absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-[340px] z-50 transition-all duration-300 ${showControls ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2 pointer-events-none'
                        }`}
                >
                    <div className="bg-[#1c1c1e]/80 backdrop-blur-xl rounded-[18px] p-2 pr-3 flex items-center gap-3 shadow-2xl border border-white/10 ring-1 ring-black/20">

                        <button
                            onClick={(e) => { e.stopPropagation(); setIsPlaying(!isPlaying); }}
                            className="w-9 h-9 flex items-center justify-center rounded-[10px] text-white transition-all active:scale-95 shrink-0 hover:bg-white/10"
                        >
                            {isPlaying ? <i className="fa-solid fa-pause text-sm"></i> : <i className="fa-solid fa-play text-sm ml-0.5"></i>}
                        </button>

                        <span className="text-[10px] font-medium text-white/90 font-mono min-w-[28px] text-right">
                            {formatTime(currentTime)}
                        </span>

                        <div className="flex-1 h-6 relative flex items-center group/scrubber cursor-pointer">
                            <div className="absolute inset-x-0 h-1 bg-white/20 rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-white rounded-full transition-all duration-100 ease-linear"
                                    style={{ width: `${(currentTime / totalDuration) * 100}%` }}
                                />
                            </div>
                            <input
                                type="range"
                                min={0}
                                max={totalDuration}
                                step={0.01}
                                value={currentTime}
                                onInput={(e) => setCurrentTime(parseFloat((e.target as HTMLInputElement).value))}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                            />
                            <div
                                className="absolute h-3 w-3 bg-white rounded-full shadow-sm pointer-events-none transition-transform duration-100 scale-0 group-hover/scrubber:scale-100"
                                style={{ left: `${(currentTime / totalDuration) * 100}%`, transform: `translateX(-50%)` }}
                            ></div>
                        </div>

                        <span className="text-[10px] font-medium text-white/50 font-mono min-w-[28px]">
                            {formatTime(totalDuration)}
                        </span>

                        <button
                            onClick={(e) => { e.stopPropagation(); toggleFullscreen(); }}
                            className="w-7 h-7 flex items-center justify-center text-white/70 hover:text-white transition-colors shrink-0"
                        >
                            <i className={`fa-solid ${isFullscreen ? 'fa-compress' : 'fa-expand'} text-xs`}></i>
                        </button>
                    </div>
                </div>


            </div>

            {isExporting && createPortal(
                <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center font-sans">
                    <div className="w-full max-w-md p-8 flex flex-col items-center text-center animate-in fade-in duration-300">
                        <div className="relative w-32 h-32 mb-8">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                <circle cx="50" cy="50" r="45" stroke="#f1f5f9" strokeWidth="8" fill="transparent" />
                                <circle cx="50" cy="50" r="45" stroke="#0f172a" strokeWidth="8" fill="transparent"
                                    strokeLinecap="round"
                                    strokeDasharray={282.7}
                                    strokeDashoffset={282.7 - (282.7 * exportProgress) / 100}
                                    className="transition-all duration-100 ease-out shadow-lg"
                                    style={{ filter: 'drop-shadow(0 0 4px rgba(15, 23, 42, 0.5))' }}
                                />
                            </svg>
                            <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <i className="fa-solid fa-clapperboard text-3xl text-slate-900 mb-1 animate-pulse"></i>
                                <span className="text-xs font-bold text-slate-900">{exportProgress}%</span>
                            </div>
                        </div>

                        <h2 className="text-3xl font-extrabold text-slate-900 mb-2 tracking-tight">Rendering Video</h2>
                        <p className="text-slate-500 mb-8 text-lg">Creating your masterpiece...</p>

                        <div className="flex gap-2 text-xs text-slate-400">
                            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">720x1280</span>
                            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">30 FPS</span>
                            <span className="px-3 py-1 bg-slate-100 rounded-full border border-slate-200">
                                {/* Display correct extension based on browser capability */}
                                {MediaRecorder.isTypeSupported('video/mp4;codecs=avc1.4d002a') ? 'MP4' : 'WEBM'}
                            </span>
                        </div>
                    </div>
                </div>,
                document.body
            )}

            {isExportSuccess && createPortal(
                <div className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 font-sans animate-in fade-in duration-300">
                    <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center">
                        <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-3xl mx-auto mb-4 border-4 border-white shadow-lg">
                            <i className="fa-solid fa-check"></i>
                        </div>
                        <h3 className="text-xl font-extrabold text-slate-900 mb-2">Export Complete!</h3>
                        <p className="text-slate-500 text-sm mb-6 font-medium">Your video has been rendered and saved successfully.</p>
                        <button
                            onClick={() => setIsExportSuccess(false)}
                            className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-xl transition-all shadow-lg hover:shadow-xl active:scale-95"
                        >
                            Awesome, Close
                        </button>
                    </div>
                </div>,
                document.body
            )}
        </div>
    );
};

export default PhonePreview;

