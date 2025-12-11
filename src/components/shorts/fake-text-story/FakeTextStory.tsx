
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { ShortsAppState, ShortsMessage } from './types';
import { generateStoryContent } from './services/geminiService';
import { SFX_OPTIONS } from './constants';

interface FakeTextStoryProps {
    appState: ShortsAppState;
    setAppState: React.Dispatch<React.SetStateAction<ShortsAppState>>;
}

// --- Custom Canvas Audio Visualizer & Editor ---
const AudioEditorModal = ({
    isOpen,
    onClose,
    sfxName,
    initialSpeed,
    initialVolume,
    initialFadeIn,
    initialFadeOut,
    initialTrimStart,
    initialTrimEnd,
    onSave
}: {
    isOpen: boolean,
    onClose: () => void,
    sfxName: string,
    initialSpeed: number,
    initialVolume: number,
    initialFadeIn: number,
    initialFadeOut: number,
    initialTrimStart: number,
    initialTrimEnd: number,
    onSave: (speed: number, volume: number, fadeIn: number, fadeOut: number, trimStart: number, trimEnd: number) => void
}) => {
    // Audio State
    const [speed, setSpeed] = useState(initialSpeed || 1);
    const [volume, setVolume] = useState(initialVolume !== undefined ? initialVolume : 1.0);
    const [fadeIn, setFadeIn] = useState(initialFadeIn || 0);
    const [fadeOut, setFadeOut] = useState(initialFadeOut || 0);

    // Editor View State
    const [zoom, setZoom] = useState(1); // 1x to 10x
    const [scrollOffset, setScrollOffset] = useState(0); // 0 to 1 (normalized)

    const [trimStart, setTrimStart] = useState(initialTrimStart || 0);
    const [trimEnd, setTrimEnd] = useState(initialTrimEnd || 0);

    // System State
    const [audioBuffer, setAudioBuffer] = useState<AudioBuffer | null>(null);
    const [peaks, setPeaks] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Playback State
    const [isPlaying, setIsPlaying] = useState(false);
    const [playbackTime, setPlaybackTime] = useState(0); // Current time in seconds within the buffer

    // Interaction State
    const [dragTarget, setDragTarget] = useState<'start' | 'end' | 'potential_selection' | 'creating_selection' | null>(null);
    const [dragStartTime, setDragStartTime] = useState<number>(0);
    const [hoverTarget, setHoverTarget] = useState<'start' | 'end' | 'selection' | null>(null);

    // Refs
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const audioContextRef = useRef<AudioContext | null>(null);
    const sourceNodeRef = useRef<AudioBufferSourceNode | null>(null);
    const animationFrameRef = useRef<number | null>(null);
    const startTimeRef = useRef<number>(0);
    const resizeObserverRef = useRef<ResizeObserver | null>(null);
    const dragStartXRef = useRef<number>(0);

    const sfxData = SFX_OPTIONS.find(s => s.name === sfxName) || SFX_OPTIONS[0];

    // 1. Initialize Audio Context & Load Data
    useEffect(() => {
        if (!isOpen || !sfxData) return;

        const loadAudio = async () => {
            setIsLoading(true);
            setError(null);
            try {
                // Initialize Context
                if (!audioContextRef.current) {
                    audioContextRef.current = new (window.AudioContext || (window as any).webkitAudioContext)();
                }

                // Fetch Blob with explicit CORS mode
                const response = await fetch(sfxData.src, { mode: 'cors' });
                if (!response.ok) {
                    throw new Error(`Failed to fetch audio (${response.status})`);
                }
                const arrayBuffer = await response.arrayBuffer();

                // Decode
                const decodedBuffer = await audioContextRef.current.decodeAudioData(arrayBuffer);
                setAudioBuffer(decodedBuffer);

                // Initial Trims
                // Note: We only set trimEnd if it wasn't provided (0) or if it exceeds duration
                if (initialTrimEnd === 0 || initialTrimEnd > decodedBuffer.duration) {
                    setTrimEnd(decodedBuffer.duration);
                } else {
                    setTrimEnd(initialTrimEnd);
                }

                // Ensure trimStart is valid
                if (initialTrimStart > decodedBuffer.duration) {
                    setTrimStart(0);
                } else {
                    setTrimStart(initialTrimStart);
                }

                // Generate Peaks for Visualization (2000 points for smoothness)
                const extractedPeaks = extractPeaks(decodedBuffer, 2000);
                setPeaks(extractedPeaks);

            } catch (e: any) {
                console.error("Audio Load Error:", e);
                setError("Failed to load audio. The source file may be missing or restricted.");
            } finally {
                setIsLoading(false);
            }
        };

        loadAudio();

        return () => {
            stopPreview();
            if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
                // We typically keep the context alive but maybe suspend it.
                // For this component we'll leave it open for reused performance or let browser GC it.
            }
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isOpen, sfxData]);

    // 2. Resize Observer to Fix Graph rendering on Modal Open
    useEffect(() => {
        if (!containerRef.current) return;

        resizeObserverRef.current = new ResizeObserver(() => {
            // Trigger a redraw
            requestAnimationFrame(draw);
        });

        resizeObserverRef.current.observe(containerRef.current);

        return () => {
            resizeObserverRef.current?.disconnect();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [audioBuffer, peaks]); // Re-attach if data changes, though mainly dependent on container

    // 3. Peak Extraction Logic
    const extractPeaks = (buffer: AudioBuffer, buckets: number): number[] => {
        const channelData = buffer.getChannelData(0); // Use mono or left channel
        const step = Math.ceil(channelData.length / buckets);
        const peaksArray: number[] = [];

        for (let i = 0; i < buckets; i++) {
            const start = i * step;
            const end = start + step;
            let max = 0;
            for (let j = start; j < end; j++) {
                if (channelData[j]) {
                    const val = Math.abs(channelData[j]);
                    if (val > max) max = val;
                }
            }
            peaksArray.push(max);
        }
        return peaksArray;
    };

    // 4. Canvas Drawing Logic (Smoothed Line Graph)
    const draw = () => {
        const canvas = canvasRef.current;
        const container = containerRef.current;
        if (!canvas || !container || !audioBuffer || peaks.length === 0) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // Handle High DPI Scaling
        const dpr = window.devicePixelRatio || 1;
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (width === 0 || height === 0) return;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, width, height);

        const centerY = height / 2;
        const totalDuration = audioBuffer.duration;

        // Calculate View Window based on Zoom & Scroll
        const visibleDuration = totalDuration / zoom;
        const startBytes = scrollOffset * (totalDuration - visibleDuration);
        const startTime = Math.max(0, startBytes);
        const endTime = Math.min(totalDuration, startTime + visibleDuration);

        const timeToX = (t: number) => ((t - startTime) / visibleDuration) * width;
        const trimStartX = timeToX(trimStart);
        const trimEndX = timeToX(trimEnd);

        // --- Helper to draw the waveform path ---
        const drawWaveformPath = (ampScale: number = 1) => {
            ctx.beginPath();

            // We need to map peaks to current view
            // peaks represents totalDuration.
            // visible window is startTime to endTime.

            const totalPeaks = peaks.length;
            const startIndex = Math.floor((startTime / totalDuration) * totalPeaks);
            const endIndex = Math.ceil((endTime / totalDuration) * totalPeaks);
            const visiblePeaks = peaks.slice(startIndex, endIndex);

            if (visiblePeaks.length === 0) return;

            const sliceWidth = width / visiblePeaks.length;

            // Top Half
            ctx.moveTo(0, centerY);
            for (let i = 0; i < visiblePeaks.length; i++) {
                const x = i * sliceWidth;
                const y = centerY - (visiblePeaks[i] * (height * 0.45) * ampScale); // Scale amplitude
                ctx.lineTo(x, y);
            }

            // Right Edge
            ctx.lineTo(width, centerY);

            // Bottom Half (Mirrored)
            for (let i = visiblePeaks.length - 1; i >= 0; i--) {
                const x = i * sliceWidth;
                const y = centerY + (visiblePeaks[i] * (height * 0.45) * ampScale);
                ctx.lineTo(x, y);
            }

            ctx.closePath();
        };

        // A. Draw Inactive Waveform (Dimmed)
        ctx.fillStyle = '#334155'; // Darker grey for background wave
        drawWaveformPath(1); // Base waveform always full height in background for reference
        ctx.fill();

        // B. Draw Active Region Waveform (Bright) - Scaled by Volume
        ctx.save();
        ctx.beginPath();

        // Clip to trimmed region relative to view
        const clipX = Math.max(0, trimStartX);
        const clipW = Math.min(width, trimEndX) - clipX;

        if (clipW > 0) {
            ctx.rect(clipX, 0, clipW, height);
            ctx.clip();

            ctx.fillStyle = '#f8fafc'; // White for active wave
            // Visual feedback: Scale waveform by volume (clamped reasonably for visibility)
            drawWaveformPath(Math.min(volume, 1.5));
            ctx.fill();
        }
        ctx.restore();

        // Draw Selection Box Border
        if (trimEndX > 0 && trimStartX < width) {
            ctx.strokeStyle = '#3b82f6';
            ctx.lineWidth = 2;
            ctx.strokeRect(trimStartX, 0, trimEndX - trimStartX, height);
        }

        // C. Draw Fade Curves (Visual Overlay)
        if (fadeIn > 0) {
            ctx.beginPath();
            ctx.strokeStyle = '#22c55e'; // Green
            ctx.lineWidth = 2;
            const fadeInEndX = timeToX(trimStart + fadeIn);
            // Draw curve relative to trim start
            if (fadeInEndX > 0 && trimStartX < width) {
                ctx.moveTo(Math.max(0, trimStartX), height);
                // Only draw if visible
                ctx.quadraticCurveTo(trimStartX, centerY, fadeInEndX, centerY - (height * 0.4 * Math.min(volume, 1)));
                ctx.stroke();

                ctx.fillStyle = 'rgba(34, 197, 94, 0.1)';
                ctx.lineTo(fadeInEndX, height);
                ctx.lineTo(trimStartX, height);
                ctx.fill();
            }
        }

        if (fadeOut > 0) {
            ctx.beginPath();
            ctx.strokeStyle = '#f59e0b'; // Amber
            ctx.lineWidth = 2;
            const fadeOutStartX = timeToX(trimEnd - fadeOut);

            if (trimEndX > 0 && fadeOutStartX < width) {
                ctx.moveTo(fadeOutStartX, centerY - (height * 0.4 * Math.min(volume, 1)));
                ctx.quadraticCurveTo(trimEndX, centerY, trimEndX, height);
                ctx.stroke();

                ctx.fillStyle = 'rgba(245, 158, 11, 0.1)';
                ctx.lineTo(trimEndX, height);
                ctx.lineTo(fadeOutStartX, height);
                ctx.fill();
            }
        }

        // D. Draw Trim Curtains (Visualizing cut areas)
        ctx.fillStyle = 'rgba(15, 23, 42, 0.6)'; // Dark overlay
        if (trimStartX > 0) ctx.fillRect(0, 0, trimStartX, height);
        if (trimEndX < width) ctx.fillRect(trimEndX, 0, width - trimEndX, height);

        // E. Draw Trim Handles
        const handleWidth = 4;

        // Start Handle
        if (trimStartX >= -handleWidth && trimStartX <= width + handleWidth) {
            ctx.fillStyle = (dragTarget === 'start' || hoverTarget === 'start') ? '#60a5fa' : '#3b82f6';
            ctx.fillRect(trimStartX - handleWidth / 2, 0, handleWidth, height);

            // Knobs
            ctx.beginPath();
            ctx.fillStyle = '#3b82f6';
            ctx.roundRect(trimStartX - 6, 0, 12, 12, 4); // Top Start
            ctx.roundRect(trimStartX - 6, height - 12, 12, 12, 4); // Bottom Start
            ctx.fill();
        }

        // End Handle
        if (trimEndX >= -handleWidth && trimEndX <= width + handleWidth) {
            ctx.fillStyle = (dragTarget === 'end' || hoverTarget === 'end') ? '#60a5fa' : '#3b82f6';
            ctx.fillRect(trimEndX - handleWidth / 2, 0, handleWidth, height);

            // Knobs
            ctx.beginPath();
            ctx.fillStyle = '#3b82f6';
            ctx.roundRect(trimEndX - 6, 0, 12, 12, 4); // Top End
            ctx.roundRect(trimEndX - 6, height - 12, 12, 12, 4); // Bottom End
            ctx.fill();
        }

        // F. Draw Playhead
        if (playbackTime > 0) {
            const playheadX = timeToX(playbackTime);
            if (playheadX >= 0 && playheadX <= width) {
                ctx.beginPath();
                ctx.strokeStyle = '#f43f5e'; // Rose
                ctx.lineWidth = 2;
                ctx.moveTo(playheadX, 0);
                ctx.lineTo(playheadX, height);
                ctx.stroke();

                // Head circle top
                ctx.beginPath();
                ctx.fillStyle = '#f43f5e';
                ctx.arc(playheadX, 0, 4, 0, Math.PI * 2);
                ctx.fill();

                // Head circle bottom
                ctx.beginPath();
                ctx.arc(playheadX, height, 4, 0, Math.PI * 2);
                ctx.fill();
            }
        }
    };

    // Draw Loop
    useEffect(() => {
        let rAF: number;
        const render = () => {
            draw();
            rAF = requestAnimationFrame(render);
        };
        render();
        return () => cancelAnimationFrame(rAF);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [audioBuffer, peaks, trimStart, trimEnd, fadeIn, fadeOut, playbackTime, speed, dragTarget, hoverTarget, zoom, scrollOffset]);



    // 5. Playback Engine
    const playPreview = async () => {
        if (!audioBuffer || !audioContextRef.current) return;
        const ctx = audioContextRef.current;
        if (ctx.state === 'suspended') await ctx.resume();

        stopPreview();

        const source = ctx.createBufferSource();
        source.buffer = audioBuffer;
        source.playbackRate.value = speed;

        const gainNode = ctx.createGain();

        // Calculate Times
        const startOffset = Math.max(0, trimStart);
        const endOffset = Math.min(audioBuffer.duration, trimEnd > 0 ? trimEnd : audioBuffer.duration);
        const durationBuffer = endOffset - startOffset;

        if (durationBuffer <= 0) return;

        const durationReal = durationBuffer / speed;
        const now = ctx.currentTime;

        // --- Fade Logic ---
        gainNode.gain.setValueAtTime(0, now);

        // Fade In
        if (fadeIn > 0) {
            gainNode.gain.linearRampToValueAtTime(volume, now + Math.min(fadeIn, durationReal));
        } else {
            gainNode.gain.setValueAtTime(volume, now);
        }

        // Fade Out
        if (fadeOut > 0) {
            const fadeOutStart = now + Math.max(0, durationReal - fadeOut);
            gainNode.gain.setValueAtTime(volume, fadeOutStart);
            gainNode.gain.linearRampToValueAtTime(0, now + durationReal);
        } else {
            gainNode.gain.setValueAtTime(volume, now + durationReal - 0.01);
            gainNode.gain.linearRampToValueAtTime(0, now + durationReal);
        }

        source.connect(gainNode);
        gainNode.connect(ctx.destination);

        source.start(now, startOffset, durationBuffer);

        sourceNodeRef.current = source;
        setIsPlaying(true);
        startTimeRef.current = now;

        source.onended = () => {
            setIsPlaying(false);
            setPlaybackTime(startOffset); // Reset to start
        };

        // Animation Loop for Playhead
        const animatePlayhead = () => {
            if (!sourceNodeRef.current) return;
            const elapsedReal = ctx.currentTime - startTimeRef.current;
            const currentBufferTime = startOffset + (elapsedReal * speed);

            if (currentBufferTime <= endOffset) {
                setPlaybackTime(currentBufferTime);
                animationFrameRef.current = requestAnimationFrame(animatePlayhead);
            }
        };
        animationFrameRef.current = requestAnimationFrame(animatePlayhead);
    };

    const stopPreview = () => {
        if (sourceNodeRef.current) {
            try { sourceNodeRef.current.stop(); } catch { /* ignore */ }
            sourceNodeRef.current = null;
        }
        if (animationFrameRef.current) {
            cancelAnimationFrame(animationFrameRef.current);
            animationFrameRef.current = null;
        }
        setIsPlaying(false);
    };

    // 6. Interaction: Drag to Create Selection / Handles
    const handleWheel = (e: React.WheelEvent<HTMLCanvasElement>) => {
        if (!audioBuffer) return;

        // Zoom Logic
        const zoomSensitivity = 0.001;
        const newZoom = Math.max(1, Math.min(10, zoom + (e.deltaY * -zoomSensitivity)));

        // Optional: Zoom towards cursor would require more math, for now just zoom center or keep scroll
        // Simple zoom update
        setZoom(newZoom);
    };

    const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!containerRef.current || !audioBuffer || isLoading) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const totalDuration = audioBuffer.duration;

        // Calculate Time at X considering Zoom/Scroll
        const visibleDuration = totalDuration / zoom;
        const startBytes = scrollOffset * (totalDuration - visibleDuration);
        const startTime = Math.max(0, startBytes);

        const timeAtClick = startTime + ((x / width) * visibleDuration);

        // Check if clicking near existing handles to Adjust
        const timeToX = (t: number) => ((t - startTime) / visibleDuration) * width;
        const startX = timeToX(trimStart);
        const endX = timeToX(trimEnd);
        const HIT_BOX = 15;

        const distStart = Math.abs(x - startX);
        const distEnd = Math.abs(x - endX);

        if (distStart < HIT_BOX && distStart < distEnd && trimStart >= startTime && trimStart <= startTime + visibleDuration) {
            setDragTarget('start');
        } else if (distEnd < HIT_BOX && trimEnd >= startTime && trimEnd <= startTime + visibleDuration) {
            setDragTarget('end');
        } else {
            // New Selection Mode:
            // Click starts a new potential selection box
            setDragTarget('potential_selection');
            setDragStartTime(timeAtClick);
            dragStartXRef.current = x;
        }
    };

    const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
        if (!containerRef.current || !audioBuffer) return;
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const width = rect.width;
        const totalDuration = audioBuffer.duration;

        // View Calculations
        const visibleDuration = totalDuration / zoom;
        const startBytes = scrollOffset * (totalDuration - visibleDuration);
        const startTime = Math.max(0, startBytes);
        const currentTimeAtCursor = Math.max(0, Math.min(totalDuration, startTime + ((x / width) * visibleDuration)));

        // Update Cursor & Hover State
        if (!dragTarget) {
            const timeToX = (t: number) => ((t - startTime) / visibleDuration) * width;
            const startX = timeToX(trimStart);
            const endX = timeToX(trimEnd);
            const HIT_BOX = 15;

            // Only hover if handle is visible
            const isStartVisible = trimStart >= startTime && trimStart <= startTime + visibleDuration;
            const isEndVisible = trimEnd >= startTime && trimEnd <= startTime + visibleDuration;

            if (isStartVisible && Math.abs(x - startX) < HIT_BOX) {
                setHoverTarget('start');
                containerRef.current.style.cursor = 'ew-resize';
            } else if (isEndVisible && Math.abs(x - endX) < HIT_BOX) {
                setHoverTarget('end');
                containerRef.current.style.cursor = 'ew-resize';
            } else {
                setHoverTarget('selection');
                containerRef.current.style.cursor = 'text'; // Indicate text/selection creation
            }
            return;
        }

        // Dragging Logic
        if (dragTarget === 'start') {
            const newStart = Math.min(currentTimeAtCursor, trimEnd - 0.1);
            setTrimStart(Math.max(0, newStart));
            setPlaybackTime(newStart);
        } else if (dragTarget === 'end') {
            const newEnd = Math.max(currentTimeAtCursor, trimStart + 0.1);
            setTrimEnd(Math.min(totalDuration, newEnd));
        } else if (dragTarget === 'potential_selection' || dragTarget === 'creating_selection') {
            // Create Box Selection
            if (Math.abs(x - dragStartXRef.current) > 5) {
                if (dragTarget === 'potential_selection') setDragTarget('creating_selection');

                const start = Math.min(dragStartTime, currentTimeAtCursor);
                const end = Math.max(dragStartTime, currentTimeAtCursor);

                // Minimum selection size
                if (end - start > 0.05) {
                    setTrimStart(start);
                    setTrimEnd(end);
                    setPlaybackTime(start);
                }
            }
        }
    };

    // Spacebar to Play/Pause
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.code === 'Space' && isOpen) {
                e.preventDefault();
                if (isPlaying) stopPreview();
                else playPreview();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, isPlaying, audioBuffer, speed, volume, trimStart, trimEnd, fadeIn, fadeOut]);


    const handleMouseUp = (e: MouseEvent | React.MouseEvent) => {
        if (dragTarget === 'potential_selection') {
            // Was just a click -> Seek
            setPlaybackTime(dragStartTime);
        }
        setDragTarget(null);
    };

    // Global mouse up to catch drags outside canvas
    useEffect(() => {
        if (dragTarget) {
            const upHandler = (e: MouseEvent) => handleMouseUp(e);
            window.addEventListener('mouseup', upHandler);
            return () => window.removeEventListener('mouseup', upHandler);
        }
    }, [dragTarget, dragStartTime]);

    const handleReset = () => {
        if (!audioBuffer) return;
        setSpeed(1);
        setVolume(1);
        setFadeIn(0);
        setFadeOut(0);
        setTrimStart(0);
        setTrimEnd(audioBuffer.duration);
        setPlaybackTime(0);
        stopPreview();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white w-full max-w-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh] animate-in zoom-in-95 duration-200">

                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center text-white shadow-md">
                            <i className={`fa-solid ${sfxData?.icon || 'fa-music'}`}></i>
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-slate-900">{sfxName || 'Sound Editor'}</h3>
                            <p className="text-xs text-slate-500 font-medium">Edit Sound Properties</p>
                        </div>
                    </div>
                    <div className="flex gap-2">
                        <button onClick={handleReset} className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:text-slate-900 hover:bg-white transition-colors">
                            Reset
                        </button>
                        <button onClick={onClose} className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-200 rounded-full transition-colors">
                            <i className="fa-solid fa-xmark text-lg"></i>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6 space-y-8 overflow-y-auto custom-scrollbar">

                    {/* Visualizer Area */}
                    <div className="space-y-3">
                        <div className="flex justify-between items-center px-1">
                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Waveform & Trim</label>
                            <span className="text-[10px] font-mono text-slate-500">
                                {trimStart.toFixed(2)}s - {trimEnd.toFixed(2)}s
                            </span>
                        </div>

                        <div className="relative h-48 bg-[#0f172a] rounded-xl border border-slate-800 overflow-hidden ring-4 ring-slate-50 select-none shadow-inner group">

                            {/* Loading / Error States */}
                            {isLoading && (
                                <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-900/80 backdrop-blur-sm">
                                    <div className="flex flex-col items-center gap-2">
                                        <i className="fa-solid fa-circle-notch fa-spin text-blue-500 text-2xl"></i>
                                        <span className="text-xs font-medium text-slate-300">Loading Waveform...</span>
                                    </div>
                                </div>
                            )}

                            {error && (
                                <div className="absolute inset-0 flex items-center justify-center z-20 bg-slate-900 p-4 text-center">
                                    <div className="flex flex-col items-center gap-2 text-red-500">
                                        <i className="fa-solid fa-triangle-exclamation text-2xl"></i>
                                        <span className="text-xs font-bold">{error}</span>
                                    </div>
                                </div>
                            )}

                            {/* Canvas Container */}
                            <div ref={containerRef} className="w-full h-full relative">
                                <canvas
                                    ref={canvasRef}
                                    onMouseDown={handleMouseDown}
                                    onMouseMove={handleMouseMove}
                                    onWheel={handleWheel}
                                    className="w-full h-full block touch-none"
                                />

                                {/* Overlay Helper Text when hovering */}
                                {!isPlaying && !dragTarget && (
                                    <div className="absolute bottom-2 right-2 px-2 py-1 bg-black/40 text-white/50 text-[9px] rounded pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity">
                                        Click & Drag to Select • Drag Blue Handles to Adjust • Scroll to Zoom
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Zoom/Scroll Controls */}
                        {zoom > 1 && (
                            <div className="flex items-center gap-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase">View</span>
                                <input
                                    type="range"
                                    min="0"
                                    max="1"
                                    step="0.01"
                                    value={scrollOffset}
                                    onChange={(e) => setScrollOffset(parseFloat(e.target.value))}
                                    className="flex-1 h-1 bg-slate-200 rounded-full appearance-none accent-slate-600"
                                />
                                <button onClick={() => { setZoom(1); setScrollOffset(0); }} className="text-[10px] text-slate-400 hover:text-slate-900">
                                    Reset View
                                </button>
                            </div>
                        )}
                    </div>

                    {/* Controls Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">

                        {/* Volume */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fa-solid fa-volume-high text-slate-400"></i> Volume
                                </label>
                                <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">{(volume * 100).toFixed(0)}%</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <button onClick={() => setVolume(0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${volume === 0 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>Mute</button>
                                <button onClick={() => setVolume(0.5)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${volume === 0.5 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>50%</button>
                                <button onClick={() => setVolume(1)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${volume === 1 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>100%</button>
                                <button onClick={() => setVolume(1.5)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${volume === 1.5 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>Boost</button>
                            </div>
                        </div>

                        {/* Speed */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fa-solid fa-gauge-high text-slate-400"></i> Speed
                                </label>
                                <span className="text-xs font-bold bg-slate-100 px-2 py-0.5 rounded text-slate-700">{speed.toFixed(1)}x</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <button onClick={() => { setSpeed(0.5); stopPreview(); }} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${speed === 0.5 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>0.5x</button>
                                <button onClick={() => { setSpeed(1); stopPreview(); }} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${speed === 1 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>1.0x</button>
                                <button onClick={() => { setSpeed(1.5); stopPreview(); }} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${speed === 1.5 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>1.5x</button>
                                <button onClick={() => { setSpeed(2.0); stopPreview(); }} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${speed === 2.0 ? 'bg-slate-900 text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600'}`}>2.0x</button>
                            </div>
                        </div>

                        {/* Fade In */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fa-solid fa-arrow-trend-up text-green-500"></i> Fade In
                                </label>
                                <span className="text-xs font-bold bg-green-50 text-green-700 px-2 py-0.5 rounded">{fadeIn.toFixed(1)}s</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <button onClick={() => setFadeIn(0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeIn === 0 ? 'bg-green-600 text-white' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>None</button>
                                <button onClick={() => setFadeIn(0.5)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeIn === 0.5 ? 'bg-green-600 text-white' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>0.5s</button>
                                <button onClick={() => setFadeIn(1.0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeIn === 1.0 ? 'bg-green-600 text-white' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>1.0s</button>
                                <button onClick={() => setFadeIn(2.0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeIn === 2.0 ? 'bg-green-600 text-white' : 'bg-green-50 hover:bg-green-100 text-green-600'}`}>2.0s</button>
                            </div>
                        </div>

                        {/* Fade Out */}
                        <div className="space-y-3">
                            <div className="flex justify-between items-end">
                                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider flex items-center gap-2">
                                    <i className="fa-solid fa-arrow-trend-down text-amber-500"></i> Fade Out
                                </label>
                                <span className="text-xs font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded">{fadeOut.toFixed(1)}s</span>
                            </div>
                            <div className="grid grid-cols-4 gap-2">
                                <button onClick={() => setFadeOut(0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeOut === 0 ? 'bg-amber-500 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-600'}`}>None</button>
                                <button onClick={() => setFadeOut(0.5)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeOut === 0.5 ? 'bg-amber-500 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-600'}`}>0.5s</button>
                                <button onClick={() => setFadeOut(1.0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeOut === 1.0 ? 'bg-amber-500 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-600'}`}>1.0s</button>
                                <button onClick={() => setFadeOut(2.0)} className={`px-2 py-2 text-[10px] font-bold rounded transition-colors ${fadeOut === 2.0 ? 'bg-amber-500 text-white' : 'bg-amber-50 hover:bg-amber-100 text-amber-600'}`}>2.0s</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 border-t border-slate-100 bg-slate-50 flex gap-4 shrink-0">
                    <button
                        onClick={isPlaying ? stopPreview : playPreview}
                        disabled={isLoading || !!error}
                        className={`flex-1 py-3 rounded-xl font-bold text-sm flex items-center justify-center gap-2 transition-all border shadow-sm ${isPlaying
                                ? 'bg-red-50 text-red-600 border-red-200 hover:bg-red-100'
                                : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:border-slate-300 disabled:opacity-50'
                            }`}
                    >
                        {isPlaying ? <i className="fa-solid fa-stop"></i> : <i className="fa-solid fa-play"></i>}
                        {isPlaying ? 'Stop Preview' : 'Preview Result'}
                    </button>
                    <button
                        onClick={() => onSave(speed, volume, fadeIn, fadeOut, trimStart, trimEnd)}
                        className="flex-1 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-sm transition-all shadow-lg shadow-slate-900/20 hover:shadow-slate-900/40 flex items-center justify-center gap-2 transform active:scale-[0.98]"
                    >
                        <i className="fa-solid fa-check"></i> Apply Changes
                    </button>
                </div>
            </div>
        </div>
    );
};

// Smoother Preview Button using RequestAnimationFrame
const SfxPreviewButton = ({ src, icon, speed = 1 }: { src: string, icon: string, speed?: number }) => {
    const [playing, setPlaying] = useState(false);
    const [progress, setProgress] = useState(0);
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const rafRef = useRef<number | null>(null);

    const togglePlay = (e: React.MouseEvent) => {
        e.stopPropagation();
        if (playing && audioRef.current) {
            stop();
        } else {
            play();
        }
    };

    const play = () => {
        const audio = new Audio(src);
        audioRef.current = audio;
        audio.playbackRate = speed;
        audio.volume = 0.5;

        const updateProgress = () => {
            if (audio.duration) {
                setProgress((audio.currentTime / audio.duration) * 100);
            }
            if (!audio.paused && !audio.ended) {
                rafRef.current = requestAnimationFrame(updateProgress);
            } else {
                setPlaying(false);
                setProgress(0);
            }
        };

        audio.onended = () => {
            setPlaying(false);
            setProgress(0);
            if (rafRef.current) cancelAnimationFrame(rafRef.current);
        };

        audio.onerror = (e) => {
            setPlaying(false);
            setProgress(0);
            console.error("Preview playback failed", e);
        };

        setPlaying(true);
        audio.play().then(() => {
            rafRef.current = requestAnimationFrame(updateProgress);
        }).catch(e => {
            console.log("Audio play failed", e);
            setPlaying(false);
        });
    };

    const stop = () => {
        if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current.currentTime = 0;
        }
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        setPlaying(false);
        setProgress(0);
    };

    useEffect(() => {
        return () => stop();
    }, []);

    const radius = 14;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (progress / 100) * circumference;

    return (
        <button
            onClick={togglePlay}
            className={`w-10 h-10 flex items-center justify-center rounded-full relative transition-all ${playing ? 'text-slate-900 bg-slate-100' : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50'}`}
        >
            <svg className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none" viewBox="0 0 40 40">
                <circle cx="20" cy="20" r={radius} fill="transparent" stroke={playing ? "#e2e8f0" : "transparent"} strokeWidth="2.5" />
                <circle
                    cx="20" cy="20" r={radius}
                    fill="transparent"
                    stroke="#0f172a"
                    strokeWidth="2.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    className="transition-all duration-75 ease-linear"
                />
            </svg>
            <i className={`fa-solid ${playing ? 'fa-stop' : 'fa-play'} text-[10px] relative z-10`}></i>
        </button>
    );
};

const FakeTextStory: React.FC<FakeTextStoryProps> = ({ appState, setAppState }) => {
    // Modals State
    const [isAiModalOpen, setIsAiModalOpen] = useState(false);
    const [isImportModalOpen, setIsImportModalOpen] = useState(false);
    const [isExportModalOpen, setIsExportModalOpen] = useState(false);

    // Audio Editing State
    const [editingSfxMessageId, setEditingSfxMessageId] = useState<string | null>(null);

    // Menu State
    const [activeSfxMessageId, setActiveSfxMessageId] = useState<string | null>(null);

    // Data State
    const [aiPrompt, setAiPrompt] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [isImporting, setIsImporting] = useState(false);
    const [importJson, setImportJson] = useState('');

    // Message Input State
    const [newMessageText, setNewMessageText] = useState('');
    const [newMessageSender, setNewMessageSender] = useState<'me' | 'them'>('me');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const sfxMenuRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (sfxMenuRef.current && !sfxMenuRef.current.contains(event.target as Node)) {
                setActiveSfxMessageId(null);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    const updateMessage = (id: string, field: keyof ShortsMessage, value: any) => {
        setAppState(prev => ({
            ...prev,
            story: {
                ...prev.story,
                messages: prev.story.messages.map(m => m.id === id ? { ...m, [field]: value } : m)
            }
        }));
    };

    const deleteMessage = (id: string) => {
        setAppState(prev => ({
            ...prev,
            story: {
                ...prev.story,
                messages: prev.story.messages.filter(m => m.id !== id)
            }
        }));
    };

    const handleAddMessage = () => {
        if (!newMessageText.trim()) return;

        const newMessage: ShortsMessage = {
            id: Date.now().toString(),
            sender: newMessageSender,
            text: newMessageText,
            type: 'text',
            sfxTiming: 'start'
        };

        setAppState(prev => ({
            ...prev,
            story: {
                ...prev.story,
                messages: [...prev.story.messages, newMessage]
            }
        }));
        setNewMessageText('');
    };

    const handleMagicWrite = async () => {
        if (!aiPrompt.trim()) return;
        setIsGenerating(true);
        try {
            const generatedMessages = await generateStoryContent(aiPrompt);
            setAppState(prev => ({
                ...prev,
                story: {
                    ...prev.story,
                    messages: [...prev.story.messages, ...generatedMessages]
                }
            }));
            setIsAiModalOpen(false);
            setAiPrompt('');
        } catch (e) {
            alert("Failed to generate story. Please try again.");
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopyJson = () => {
        const data = JSON.stringify(appState.story.messages, null, 2);
        navigator.clipboard.writeText(data);
        setIsExportModalOpen(false);
    };

    const handleImportJson = () => {
        setIsImporting(true);
        setTimeout(() => {
            try {
                const parsed = JSON.parse(importJson);
                if (Array.isArray(parsed)) {
                    setAppState(prev => ({
                        ...prev,
                        story: {
                            ...prev.story,
                            messages: parsed
                        }
                    }));
                    setIsImportModalOpen(false);
                    setImportJson('');
                } else {
                    alert("Invalid format: Root must be an array of messages.");
                }
            } catch (e) {
                alert("Invalid JSON format.");
            } finally {
                setIsImporting(false);
            }
        }, 800);
    };

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                if (event.target?.result) {
                    setAppState(prev => ({
                        ...prev,
                        story: {
                            ...prev.story,
                            contactImage: event.target!.result as string
                        }
                    }));
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveAudioSettings = (speed: number, volume: number, fadeIn: number, fadeOut: number, trimStart: number, trimEnd: number) => {
        if (editingSfxMessageId) {
            updateMessage(editingSfxMessageId, 'sfxSpeed', speed);
            updateMessage(editingSfxMessageId, 'sfxVolume', volume);
            updateMessage(editingSfxMessageId, 'sfxFadeIn', fadeIn);
            updateMessage(editingSfxMessageId, 'sfxFadeOut', fadeOut);
            updateMessage(editingSfxMessageId, 'sfxTrimStart', trimStart);
            updateMessage(editingSfxMessageId, 'sfxTrimEnd', trimEnd);
        }
        setEditingSfxMessageId(null);
    };

    const getActiveSfxName = () => {
        if (!editingSfxMessageId) return '';
        const msg = appState.story.messages.find(m => m.id === editingSfxMessageId);
        return msg?.sfx || '';
    };

    const getActiveSfxSettings = () => {
        if (!editingSfxMessageId) return { speed: 1, volume: 1, fadeIn: 0, fadeOut: 0, trimStart: 0, trimEnd: 0 };
        const msg = appState.story.messages.find(m => m.id === editingSfxMessageId);
        return {
            speed: msg?.sfxSpeed || 1,
            volume: msg?.sfxVolume !== undefined ? msg.sfxVolume : 1,
            fadeIn: msg?.sfxFadeIn || 0,
            fadeOut: msg?.sfxFadeOut || 0,
            trimStart: msg?.sfxTrimStart || 0,
            trimEnd: msg?.sfxTrimEnd || 0
        };
    };

    const activeSettings = getActiveSfxSettings();

    return (
        <div className="bg-white rounded-3xl shadow-sm border border-slate-200 text-slate-800 relative h-full flex flex-col">
            <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.1/css/all.min.css" />

            {/* Audio Editor Modal */}
            {editingSfxMessageId && (
                <AudioEditorModal
                    isOpen={!!editingSfxMessageId}
                    onClose={() => setEditingSfxMessageId(null)}
                    sfxName={getActiveSfxName()}
                    initialSpeed={activeSettings.speed}
                    initialVolume={activeSettings.volume}
                    initialFadeIn={activeSettings.fadeIn}
                    initialFadeOut={activeSettings.fadeOut}
                    initialTrimStart={activeSettings.trimStart}
                    initialTrimEnd={activeSettings.trimEnd}
                    onSave={handleSaveAudioSettings}
                />
            )}

            {/* Header Section */}
            <div className="px-8 py-6 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-4 shrink-0">
                <h2 className="text-2xl font-bold text-slate-900">Text Script</h2>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsExportModalOpen(true)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition-colors flex items-center gap-2"
                    >
                        <i className="fa-solid fa-download"></i> Export JSON
                    </button>
                    <button
                        onClick={() => setIsImportModalOpen(true)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-full text-xs font-bold transition-colors flex items-center gap-2"
                    >
                        <i className="fa-solid fa-file-import"></i> Import
                    </button>
                    <button
                        onClick={() => setIsAiModalOpen(true)}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-full transition-all shadow-lg shadow-slate-900/20 flex items-center gap-2"
                    >
                        <i className="fa-solid fa-wand-magic-sparkles"></i> AI Writer
                    </button>
                </div>
            </div>

            <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-white">
                {/* Profile Config */}
                <div className="flex items-center gap-6 px-8 py-6 shrink-0 border-b border-slate-100">
                    <div
                        className="relative group cursor-pointer"
                        onClick={() => fileInputRef.current?.click()}
                        title="Click to upload photo"
                    >
                        <input
                            type="file"
                            ref={fileInputRef}
                            className="hidden"
                            accept="image/*"
                            onChange={handleImageUpload}
                        />
                        <div className="w-20 h-20 rounded-full bg-slate-100 border-2 border-slate-200 overflow-hidden flex items-center justify-center text-slate-400 text-2xl font-bold uppercase shadow-sm transition-all group-hover:border-slate-400 group-hover:shadow-md">
                            {appState.story.contactImage ? (
                                <img
                                    src={appState.story.contactImage}
                                    alt="Profile"
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                <span>{appState.story.contactName.charAt(0) || 'U'}</span>
                            )}
                        </div>
                        <div className="absolute bottom-0 right-0 w-7 h-7 bg-slate-900 rounded-full border-2 border-white flex items-center justify-center text-white shadow-md transition-transform group-hover:scale-110">
                            <i className="fa-solid fa-camera text-[12px]"></i>
                        </div>
                    </div>

                    <div className="flex-1 space-y-3">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Profile Name</label>
                            <input
                                type="text"
                                value={appState.story.contactName}
                                onChange={(e) => setAppState(prev => ({ ...prev, story: { ...prev.story, contactName: e.target.value } }))}
                                className="w-full bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-900 font-medium focus:ring-2 focus:ring-slate-900/10 focus:border-slate-900 transition-all outline-none"
                                placeholder="Enter name"
                            />
                        </div>
                        <button
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-slate-500 hover:text-slate-900 font-semibold transition-colors flex items-center gap-2 group"
                        >
                            <span className="w-6 h-6 rounded-full bg-slate-100 group-hover:bg-slate-200 flex items-center justify-center transition-colors">
                                <i className="fa-solid fa-image"></i>
                            </span>
                            Upload Custom Photo
                        </button>
                    </div>
                </div>

                {/* Messages List Header */}
                <div className="flex-1 flex flex-col min-h-0">
                    <div className="flex items-center justify-between px-8 py-4 border-b border-slate-100 bg-white z-10 shrink-0">
                        <h3 className="font-semibold text-lg text-slate-900">Messages</h3>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setAppState(prev => ({ ...prev, story: { ...prev.story, messages: prev.story.messages.reverse() } }))}
                                className="text-xs flex items-center gap-1 text-slate-500 hover:text-slate-900 px-3 py-1.5 rounded-md hover:bg-slate-50 transition-colors border border-slate-200"
                            >
                                Swap All <i className="fa-solid fa-arrow-right-arrow-left"></i>
                            </button>
                            <button
                                onClick={() => setAppState(prev => ({ ...prev, story: { ...prev.story, messages: [] } }))}
                                className="text-xs flex items-center gap-1 text-slate-500 hover:text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50 transition-colors border border-slate-200"
                            >
                                Delete All <i className="fa-regular fa-trash-can"></i>
                            </button>
                        </div>
                    </div>

                    {/* Messages List */}
                    <div className="flex-1 overflow-y-auto custom-scrollbar px-8 py-4 space-y-3 relative">
                        {appState.story.messages.map((msg) => {
                            const isSfxMenuOpen = activeSfxMessageId === msg.id;
                            return (
                                <div
                                    key={msg.id}
                                    className={`flex items-center gap-4 py-1 group relative ${isSfxMenuOpen ? 'z-50' : 'z-0'}`}
                                >

                                    {/* Audio Icon / SFX Menu Trigger */}
                                    <div className="relative flex items-center gap-1">
                                        <button
                                            onClick={() => setActiveSfxMessageId(isSfxMenuOpen ? null : msg.id)}
                                            className={`w-9 h-9 flex items-center justify-center rounded-xl border transition-all duration-200 ${msg.sfx
                                                    ? 'bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-900/20'
                                                    : 'bg-white border-slate-200 text-slate-400 hover:text-slate-900 hover:border-slate-400 hover:shadow-sm'
                                                }`}
                                            title={msg.sfx ? `SFX: ${msg.sfx}` : "Add Sound Effect"}
                                        >
                                            <i className={`fa-solid ${msg.sfx ? 'fa-music' : 'fa-plus'} ${msg.sfx ? 'text-xs' : 'text-[10px]'}`}></i>
                                        </button>

                                        {/* Direct Edit Button */}
                                        {msg.sfx && (
                                            <button
                                                onClick={() => setEditingSfxMessageId(msg.id)}
                                                className="w-8 h-8 flex items-center justify-center rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900 transition-colors"
                                                title="Edit Audio"
                                            >
                                                <i className="fa-solid fa-sliders text-xs"></i>
                                            </button>
                                        )}

                                        {/* SFX Popover Menu */}
                                        {isSfxMenuOpen && (
                                            <div
                                                ref={sfxMenuRef}
                                                className="absolute left-0 top-full mt-2 w-80 bg-white rounded-3xl shadow-2xl ring-1 ring-slate-900/5 p-4 origin-top-left z-[100] animate-in fade-in zoom-in-95 duration-200 border border-slate-100"
                                            >
                                                <div className="flex items-center justify-between mb-4 px-1">
                                                    <span className="text-xs font-bold text-slate-800 tracking-wide">Sound Effects</span>
                                                    {msg.sfx && (
                                                        <button
                                                            onClick={(e) => { e.stopPropagation(); updateMessage(msg.id, 'sfx', undefined); setActiveSfxMessageId(null); }}
                                                            className="text-[10px] text-red-500 hover:text-red-600 font-bold px-2 py-0.5 transition-all"
                                                        >
                                                            Clear
                                                        </button>
                                                    )}
                                                </div>

                                                {/* Edit Audio Button in Menu (Top) */}
                                                {msg.sfx && (
                                                    <div className="mb-2">
                                                        <button
                                                            onClick={() => { setEditingSfxMessageId(msg.id); setActiveSfxMessageId(null); }}
                                                            className="w-full py-2 bg-slate-900 text-white rounded-lg text-xs font-bold mb-3 flex items-center justify-center gap-2 hover:bg-slate-800 transition-colors shadow-sm"
                                                        >
                                                            <i className="fa-solid fa-sliders"></i> Edit Audio Settings
                                                        </button>

                                                        {/* Timing Toggle */}
                                                        <div className="mb-4 flex bg-slate-100 p-1 rounded-xl">
                                                            <button
                                                                onClick={() => updateMessage(msg.id, 'sfxTiming', 'start')}
                                                                className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${!msg.sfxTiming || msg.sfxTiming === 'start' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                                                            >
                                                                At Start
                                                            </button>
                                                            <button
                                                                onClick={() => updateMessage(msg.id, 'sfxTiming', 'after')}
                                                                className={`flex-1 py-1.5 text-[10px] font-bold rounded-lg transition-all ${msg.sfxTiming === 'after' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                                                            >
                                                                After 0.7s
                                                            </button>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto custom-scrollbar">
                                                    {SFX_OPTIONS.map((sfx) => {
                                                        const isSelected = msg.sfx === sfx.name;
                                                        return (
                                                            <div key={sfx.id} className={`group flex items-center gap-3 p-1.5 rounded-2xl transition-all border ${isSelected ? 'bg-slate-50 border-slate-300' : 'hover:bg-slate-50 border-transparent'}`}>

                                                                <SfxPreviewButton src={sfx.src} icon={sfx.icon} />

                                                                <button
                                                                    onClick={() => { updateMessage(msg.id, 'sfx', sfx.name); if (!msg.sfxSpeed) updateMessage(msg.id, 'sfxSpeed', 1); setActiveSfxMessageId(null); }}
                                                                    className="flex-1 text-left py-1"
                                                                >
                                                                    <span className={`block text-xs font-bold ${isSelected ? 'text-slate-900' : 'text-slate-700'}`}>{sfx.name}</span>
                                                                </button>

                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        updateMessage(msg.id, 'sfx', sfx.name);
                                                                        if (!msg.sfxSpeed) updateMessage(msg.id, 'sfxSpeed', 1);
                                                                        setEditingSfxMessageId(msg.id);
                                                                        setActiveSfxMessageId(null);
                                                                    }}
                                                                    className="w-7 h-7 flex items-center justify-center rounded-full bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-400 transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                                                                    title="Select & Edit"
                                                                >
                                                                    <i className="fa-solid fa-sliders text-[10px]"></i>
                                                                </button>

                                                                {isSelected && <div className="pr-1"><i className="fa-solid fa-circle-check text-slate-900"></i></div>}
                                                            </div>
                                                        )
                                                    })}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Text Input */}
                                    <div className="flex-1">
                                        <input
                                            type="text"
                                            value={msg.text}
                                            onChange={(e) => updateMessage(msg.id, 'text', e.target.value)}
                                            className="w-full bg-transparent border border-transparent hover:border-slate-200 focus:border-slate-300 rounded-lg px-3 py-2 text-slate-800 focus:ring-0 placeholder-slate-400 transition-all"
                                            placeholder="Message text..."
                                        />
                                    </div>

                                    {/* Controls */}
                                    <div className="flex items-center gap-4">
                                        <button
                                            onClick={() => updateMessage(msg.id, 'sender', msg.sender === 'me' ? 'them' : 'me')}
                                            className={`relative w-14 h-8 rounded-full transition-colors duration-300 focus:outline-none ${msg.sender === 'me' ? 'bg-[#1e293b]' : 'bg-slate-200'
                                                }`}
                                        >
                                            <div
                                                className={`absolute top-1 bottom-1 w-6 h-6 bg-white rounded-full shadow-sm flex items-center justify-center transition-transform duration-300 ${msg.sender === 'me' ? 'translate-x-7' : 'translate-x-1'
                                                    }`}
                                            >
                                                <i className={`fa-solid fa-comment ${msg.sender === 'me' ? 'text-[#1e293b]' : 'text-slate-400'} text-[10px]`}></i>
                                            </div>
                                        </button>

                                        <button
                                            onClick={() => deleteMessage(msg.id)}
                                            className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors"
                                        >
                                            <i className="fa-regular fa-trash-can"></i>
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* New Message Input Row */}
                    <div className="flex items-center gap-4 px-8 pt-4 pb-2 bg-slate-50 border-t border-slate-100 z-20 shrink-0">
                        <div className="w-8 h-8 flex items-center justify-center text-slate-300">
                            <i className="fa-regular fa-image"></i>
                        </div>
                        <div className="flex-1">
                            <input
                                type="text"
                                value={newMessageText}
                                onChange={(e) => setNewMessageText(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleAddMessage()}
                                className="w-full bg-slate-50 border border-slate-200 rounded-lg px-4 py-3 text-slate-800 focus:ring-2 focus:ring-slate-100 focus:border-slate-400 outline-none transition-all"
                                placeholder="Type your message here..."
                            />
                        </div>
                        <div className="flex items-center gap-4">
                            <button
                                onClick={() => setNewMessageSender(prev => prev === 'me' ? 'them' : 'me')}
                                className={`relative w-14 h-8 rounded-full transition-colors duration-300 focus:outline-none ${newMessageSender === 'me' ? 'bg-[#1e293b]' : 'bg-slate-200'
                                    }`}
                            >
                                <div
                                    className={`absolute top-1 bottom-1 w-6 h-6 bg-white rounded-full shadow-sm flex items-center justify-center transition-transform duration-300 ${newMessageSender === 'me' ? 'translate-x-7' : 'translate-x-1'
                                        }`}
                                >
                                    <i className={`fa-solid fa-comment ${newMessageSender === 'me' ? 'text-[#1e293b]' : 'text-slate-400'} text-[10px]`}></i>
                                </div>
                            </button>

                            <button
                                onClick={handleAddMessage}
                                disabled={!newMessageText.trim()}
                                className="w-8 h-8 flex items-center justify-center text-slate-400 hover:text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            >
                                <i className="fa-solid fa-paper-plane"></i>
                            </button>
                        </div>
                    </div>

                    <button
                        onClick={handleAddMessage}
                        className="mx-8 mb-6 mt-2 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-900/10 shrink-0"
                    >
                        <i className="fa-solid fa-plus"></i> Add Message
                    </button>

                </div>
            </div>

            {/* --- AI Writer Modal --- */}
            {isAiModalOpen && (
                <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                        <div className="bg-slate-900 p-6 text-white text-center">
                            <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-md">
                                <i className="fa-solid fa-wand-magic-sparkles text-2xl"></i>
                            </div>
                            <h3 className="text-xl font-bold">AI Story Writer</h3>
                            <p className="text-slate-300 text-sm mt-1">Describe your scene and let magic happen</p>
                        </div>

                        <div className="p-6">
                            <textarea
                                value={aiPrompt}
                                onChange={(e) => setAiPrompt(e.target.value)}
                                className="w-full h-32 bg-slate-50 border border-slate-200 rounded-xl p-4 text-slate-800 focus:ring-2 focus:ring-slate-500 focus:outline-none resize-none mb-4"
                                placeholder="E.g. Two best friends discussing a secret they found in the school basement..."
                            ></textarea>

                            <button
                                onClick={handleMagicWrite}
                                disabled={isGenerating || !aiPrompt.trim()}
                                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isGenerating ? (
                                    <>
                                        <i className="fa-solid fa-circle-notch fa-spin"></i> Writing...
                                    </>
                                ) : (
                                    <>
                                        <i className="fa-solid fa-bolt"></i> Generate Script
                                    </>
                                )}
                            </button>
                            <button
                                onClick={() => setIsAiModalOpen(false)}
                                className="w-full mt-2 py-2 text-slate-400 hover:text-slate-600 text-sm font-medium"
                            >
                                Cancel
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- Export Modal --- */}
            {isExportModalOpen && (
                <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-slate-900">Export Script</h3>
                            <button onClick={() => setIsExportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <i className="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-slate-500 mb-2">Copy this JSON code to save or transfer your script:</p>
                            <textarea
                                readOnly
                                value={JSON.stringify(appState.story.messages, null, 2)}
                                className="w-full h-48 bg-slate-50 text-slate-600 font-mono text-xs rounded-xl p-4 focus:ring-2 focus:ring-slate-500 focus:outline-none resize-none mb-4"
                            ></textarea>
                            <button
                                onClick={handleCopyJson}
                                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-slate-900/20 flex items-center justify-center gap-2"
                            >
                                <i className="fa-regular fa-copy"></i> Copy to Clipboard
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* --- Import Modal --- */}
            {isImportModalOpen && (
                <div className="absolute inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in duration-300">
                        <div className="p-6 border-b border-slate-100 flex justify-between items-center">
                            <h3 className="text-lg font-bold text-slate-900">Import Script</h3>
                            <button onClick={() => setIsImportModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                                <i className="fa-solid fa-xmark text-xl"></i>
                            </button>
                        </div>
                        <div className="p-6">
                            <p className="text-sm text-slate-500 mb-2">Paste your JSON script below:</p>
                            <textarea
                                value={importJson}
                                onChange={(e) => setImportJson(e.target.value)}
                                className="w-full h-48 bg-slate-50 text-slate-800 font-mono text-xs rounded-xl p-4 focus:ring-2 focus:ring-slate-500 focus:outline-none resize-none mb-4 border border-slate-200"
                                placeholder='[{"id":"1", "sender":"me", "text":"hello"}]'
                            ></textarea>
                            <button
                                onClick={handleImportJson}
                                disabled={!importJson.trim() || isImporting}
                                className="w-full py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold transition-all shadow-lg shadow-slate-900/20 disabled:opacity-50 flex items-center justify-center gap-2"
                            >
                                {isImporting ? <i className="fa-solid fa-spinner fa-spin"></i> : "Load Messages"}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
};

export default FakeTextStory;

