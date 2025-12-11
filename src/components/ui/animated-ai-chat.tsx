"use client";

import { useEffect, useRef, useCallback, useTransition } from "react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import {
    ArrowUpIcon,
    Paperclip,
    LoaderIcon,
    Sparkles,
    Calculator,
    Newspaper,
    Chrome,
    XIcon
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import * as React from "react"

interface UseAutoResizeTextareaProps {
    minHeight: number;
    maxHeight?: number;
}

function useAutoResizeTextarea({
    minHeight,
    maxHeight,
}: UseAutoResizeTextareaProps) {
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const adjustHeight = useCallback(
        (reset?: boolean) => {
            const textarea = textareaRef.current;
            if (!textarea) return;

            if (reset) {
                textarea.style.height = `${minHeight}px`;
                return;
            }

            textarea.style.height = `${minHeight}px`;
            const newHeight = Math.max(
                minHeight,
                Math.min(
                    textarea.scrollHeight,
                    maxHeight ?? Number.POSITIVE_INFINITY
                )
            );
            textarea.style.height = `${newHeight}px`;
        },
        [minHeight, maxHeight]
    );

    useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = `${minHeight}px`;
        }
    }, [minHeight]);

    useEffect(() => {
        const handleResize = () => adjustHeight();
        window.addEventListener("resize", handleResize);
        return () => window.removeEventListener("resize", handleResize);
    }, [adjustHeight]);

    return { textareaRef, adjustHeight };
}

interface CommandSuggestion {
    icon: React.ReactNode;
    label: string;
    description: string;
    prefix: string; // This will now be the full prompt we want to send
    actionType?: 'vibecoder' | 'chat' | 'browser';
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  containerClassName?: string;
  showRing?: boolean;
}

const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, containerClassName, showRing = true, ...props }, ref) => {
    const [isFocused, setIsFocused] = React.useState(false);
    
    return (
      <div className={cn(
        "relative",
        containerClassName
      )}>
        <textarea
          className={cn(
            "flex min-h-[60px] w-full rounded-xl border border-transparent bg-transparent px-4 py-3 text-base shadow-none outline-none focus:ring-0",
            "resize-none placeholder:text-muted-foreground/60 text-foreground",
            "disabled:cursor-not-allowed disabled:opacity-50",
            className
          )}
          ref={ref}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          {...props}
        />
        
        {/* Animated Ring - Subtle & Professional */}
        {showRing && (
            <motion.div 
                className="absolute inset-0 rounded-xl pointer-events-none"
                initial={false}
                animate={{ 
                    boxShadow: isFocused 
                        ? "0 0 0 2px rgba(0,0,0,0.05), 0 4px 12px rgba(0,0,0,0.05)" 
                        : "0 0 0 1px rgba(0,0,0,0.05), 0 2px 4px rgba(0,0,0,0.02)"
                }}
                transition={{ duration: 0.2 }}
            />
        )}
      </div>
    )
  }
)
Textarea.displayName = "Textarea"

interface AnimatedAIChatProps {
    onSend: (message: string, actionType?: 'vibecoder' | 'chat' | 'browser') => void;
    disabled?: boolean;
}

export function AnimatedAIChat({ onSend, disabled }: AnimatedAIChatProps) {
    const [value, setValue] = useState("");
    const [attachments, setAttachments] = useState<string[]>([]);
    const [isTyping, setIsTyping] = useState(false);
    const [_, startTransition] = useTransition();
    const [activeSuggestion, setActiveSuggestion] = useState<number>(-1);
    const [showCommandPalette, setShowCommandPalette] = useState(false);
    
    const { textareaRef, adjustHeight } = useAutoResizeTextarea({
        minHeight: 60,
        maxHeight: 200,
    });

    const commandPaletteRef = useRef<HTMLDivElement>(null);

    const commandSuggestions: CommandSuggestion[] = [
        { 
            icon: <Calculator className="w-4 h-4" />, 
            label: "Vibe Code a Calculator", 
            description: "Create a calculator app", 
            prefix: "Create a modern, fully functional calculator application using React and Tailwind CSS. It should handle standard arithmetic operations.",
            actionType: 'vibecoder'
        },
        { 
            icon: <Newspaper className="w-4 h-4" />, 
            label: "Latest News Today", 
            description: "Get the latest headlines", 
            prefix: "What are the most important news headlines today?",
            actionType: 'chat'
        },
        { 
            icon: <Chrome className="w-4 h-4" />, 
            label: "Open Chrome", 
            description: "Launch Chrome browser", 
            prefix: "Launch Google Chrome",
            actionType: 'browser'
        },
        { 
            icon: <Sparkles className="w-4 h-4" />, 
            label: "Improve", 
            description: "Improve existing UI design", 
            prefix: "Analyze the current UI code and suggest improvements for better UX and visual appeal.",
            actionType: 'vibecoder'
        },
    ];

    // We only show command palette if typing '/'
    useEffect(() => {
        if (value.startsWith('/') && !value.includes(' ')) {
            setShowCommandPalette(true);
            // Filter logic could go here if we had more '/' commands
        } else {
            setShowCommandPalette(false);
        }
    }, [value]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            const commandButton = document.querySelector('[data-command-button]');
            
            if (commandPaletteRef.current && 
                !commandPaletteRef.current.contains(target) && 
                !commandButton?.contains(target)) {
                setShowCommandPalette(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
        if (showCommandPalette) {
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveSuggestion(prev => 
                    prev < commandSuggestions.length - 1 ? prev + 1 : 0
                );
            } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveSuggestion(prev => 
                    prev > 0 ? prev - 1 : commandSuggestions.length - 1
                );
            } else if (e.key === 'Tab' || e.key === 'Enter') {
                e.preventDefault();
                if (activeSuggestion >= 0) {
                    const selectedCommand = commandSuggestions[activeSuggestion];
                    handleActionSelection(selectedCommand);
                }
            } else if (e.key === 'Escape') {
                e.preventDefault();
                setShowCommandPalette(false);
            }
        } else if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            if (value.trim()) {
                handleSendMessage();
            }
        }
    };

    const handleSendMessage = (overridePrompt?: string, actionType?: 'vibecoder' | 'chat' | 'browser') => {
        const promptToSend = overridePrompt || value;
        
        if (promptToSend.trim()) {
            startTransition(() => {
                setIsTyping(true);
                onSend(promptToSend, actionType); // Propagate up
                
                // Reset UI immediately
                setValue("");
                setIsTyping(false);
                adjustHeight(true);
            });
        }
    };

    const handleAttachFile = () => {
        const mockFileName = `file-${Math.floor(Math.random() * 1000)}.pdf`;
        setAttachments(prev => [...prev, mockFileName]);
    };

    const removeAttachment = (index: number) => {
        setAttachments(prev => prev.filter((_, i) => i !== index));
    };

    const handleActionSelection = (suggestion: CommandSuggestion) => {
        // For action buttons, we want to execute immediately
        handleSendMessage(suggestion.prefix, suggestion.actionType);
        setShowCommandPalette(false);
    };

    return (
        <div className="w-full max-w-2xl mx-auto relative flex flex-col gap-4">
            
            {/* Input Area */}
            <motion.div 
                className="relative bg-transparent"
                initial={{ scale: 0.98, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.3 }}
            >
                <div className="p-0">
                    <div className="relative backdrop-blur-xl bg-gray-100/80 dark:bg-neutral-900/80 rounded-full border border-black/5 dark:border-white/10 shadow-lg flex items-center pr-2 pl-4 py-1 transition-all focus-within:ring-2 focus-within:ring-indigo-500/20 focus-within:border-indigo-500/50">
                        <Textarea
                            ref={textareaRef}
                            value={value}
                            onChange={(e) => {
                                setValue(e.target.value);
                                adjustHeight();
                            }}
                            onKeyDown={handleKeyDown}
                            placeholder="Type a command or ask anything..."
                            containerClassName="flex-1 min-w-0"
                            disabled={disabled}
                            showRing={false}
                            className="min-h-[44px] py-2.5 px-0 border-0 shadow-none focus:ring-0 bg-transparent resize-none dark:text-white dark:placeholder:text-neutral-500 text-sm"
                            rows={1}
                        />
                        
                        <div className="flex items-center gap-1.5 ml-2 flex-shrink-0">
                            <motion.button
                                type="button"
                                onClick={handleAttachFile}
                                whileTap={{ scale: 0.94 }}
                                className="p-2 text-neutral-500 hover:text-neutral-900 dark:hover:text-white rounded-full transition-colors relative group hover:bg-black/5 dark:hover:bg-white/10"
                            >
                                <Paperclip className="w-4 h-4" />
                            </motion.button>
                            
                            <motion.button
                                type="button"
                                onClick={() => handleSendMessage()}
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                disabled={isTyping || !value.trim()}
                                className={cn(
                                    "p-2 rounded-full transition-all flex items-center justify-center w-9 h-9",
                                    value.trim()
                                        ? "bg-indigo-600 text-white shadow-md hover:bg-indigo-700"
                                        : "bg-neutral-200 text-neutral-400 dark:bg-neutral-800 dark:text-neutral-600"
                                )}
                            >
                                {isTyping ? (
                                    <LoaderIcon className="w-4 h-4 animate-spin" />
                                ) : (
                                    <ArrowUpIcon className="w-5 h-5" />
                                )}
                            </motion.button>
                        </div>
                    </div>
                </div>

                <AnimatePresence>
                    {attachments.length > 0 && (
                        <motion.div 
                            className="px-4 pt-2 flex gap-2 flex-wrap justify-center"
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                        >
                            {attachments.map((file, index) => (
                                <motion.div
                                    key={index}
                                    className="flex items-center gap-2 text-xs bg-white/50 dark:bg-black/50 backdrop-blur-md border border-black/5 dark:border-white/10 py-1 px-2 rounded-md text-foreground/70 shadow-sm"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.9 }}
                                >
                                    <span>{file}</span>
                                    <button 
                                        onClick={() => removeAttachment(index)}
                                        className="text-foreground/40 hover:text-foreground transition-colors"
                                    >
                                        <XIcon className="w-3 h-3" />
                                    </button>
                                </motion.div>
                            ))}
                        </motion.div>
                    )}
                </AnimatePresence>
            </motion.div>

            {/* Action Buttons / Suggestions */}
            <div className="flex flex-wrap items-center justify-center gap-2 px-4">
                {commandSuggestions.map((suggestion, index) => (
                    <motion.button
                        key={suggestion.label}
                        onClick={() => handleActionSelection(suggestion)}
                        className="flex items-center gap-2 px-3 py-2 bg-white/50 dark:bg-white/5 hover:bg-white/80 dark:hover:bg-white/10 rounded-xl border border-black/5 dark:border-white/5 text-xs font-medium text-foreground/70 hover:text-foreground transition-all shadow-sm backdrop-blur-sm"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        whileHover={{ scale: 1.02, y: -1 }}
                        whileTap={{ scale: 0.98 }}
                    >
                        <span className="opacity-70">{suggestion.icon}</span>
                        <span>{suggestion.label}</span>
                    </motion.button>
                ))}
            </div>
        </div>
    );
}


