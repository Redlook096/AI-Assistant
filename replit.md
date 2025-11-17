# AI Assistant - Next Generation AI Platform

## Overview
A professional, lightweight AI assistant application powered by OpenAI's GPT-5 model. This application features three core interaction modes (Chat, Voice Call, Vibe Coder), a clean light theme design, and optimized performance for professional presentations. Completely static background with no animations for maximum performance and lightweight operation.

## Key Features

### 1. **Chat Interface**
- Full conversational AI powered by GPT-5
- Clean icon-based empty state (Sparkles icon with gradient)
- Markdown support with refined syntax highlighting for code
- Message history tracking with smooth scrolling
- Bottom-docked iOS-like input bar for easy access
- Light theme with white message bubbles on light gray background
- Comprehensive error handling with user-friendly messages

### 2. **Voice Call Mode**
- Interactive voice call interface with icon-based visuals
- Phone/Mic icons with CSS-only pulse animations
- Compact control buttons for mute and hang up
- Visual feedback during conversation with status indicators
- Lightweight performance with no heavy animations

### 3. **Vibe Coder**
- Compact split-screen interface with refined spacing (stacks vertically on mobile)
- Elite AI code generation with enhanced system prompt for professional, production-ready code
- AI automatically adds polish, micro-interactions, and details beyond basic requests
- Multiple file tabs for viewing different generated files
- Compact code syntax highlighting with optimized font sizing
- Toggle between preview and code views with refined tabs
- Light theme with clean white/gray color scheme

### 4. **Theme Customization**
- 6 beautiful light color themes: Purple Dream, Ocean Blue, Emerald Forest, Rose Gold, Violet Sunset, Amber Glow
- Real-time theme switching affects UI accent colors and gradients
- Seamless theme transitions throughout all interfaces
- Settings panel with visual theme preview cards
- Light theme gradients (from-purple-50 to-blue-50 range)

### 5. **Static, Lightweight Background**
- Simple bg-gray-50 static background - no animations
- No orbs or heavy visual effects in background
- Optimized for minimal GPU usage and 60fps performance
- Professional, clean appearance suitable for presentations
- Lightweight operation for smooth, responsive experience

### 6. **Professional Desktop UI**
- **Vertical Dock Navigation** (Apple-style):
  - Positioned on left side with glassmorphism backdrop blur
  - Apple-style magnification on hover (64px → 72px)
  - 4 navigation icons: MessageSquareText, PhoneCall, Sparkles, Sliders
  - Active state with white background and black icon (iOS-like)
  - Faster animations (150ms duration) for snappy feel
  - Label tooltips with proper positioning
  - z-index 40 ensures visibility above all content
- **iOS-like Input Bar** (Bottom-Docked):
  - Fixed to bottom of screen for easy access
  - Light white/90 background with backdrop blur
  - Rounded 2xl corners for modern iOS aesthetic
  - Clean borders with focus ring
  - Indigo send button with white icon
  - Auto-resize textarea up to 120px height
  - Proper spacing (ml-20) to account for vertical dock
- **Light Theme Throughout**:
  - Gray-900 text for headings, gray-600 for body text
  - White/90 message bubbles and cards
  - Gray-50/100 backgrounds for sections
  - High contrast for accessibility
- Refined, compact element sizing optimized for desktop applications
- Fully responsive design that adapts to all screen sizes
- Clean, professional appearance suitable for presentations

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for minimal animations
- **Radix UI** for accessible components
- **React Markdown** with syntax highlighting
- **Lucide React** for icons

### Backend
- **Express** server (Node.js)
- **OpenAI API** (GPT-5 model)
- **CORS** enabled for frontend communication

### Development Tools
- **TypeScript** for type safety
- **tsx** for running TypeScript files
- **ESLint** for code quality

## Project Structure

```
├── src/
│   ├── components/
│   │   ├── ui/          # Reusable UI components (dock, tabs, compact-input)
│   │   ├── MainApp.tsx           # Main layout with vertical dock
│   │   ├── VerticalDock.tsx      # Apple-style dock with magnification
│   │   ├── ChatInterface.tsx     # AI chat with iOS-like input
│   │   ├── VoiceCallInterface.tsx # Voice call simulation
│   │   ├── VibeCoderInterface.tsx # Code generation interface
│   │   └── SettingsInterface.tsx  # Theme customization
│   ├── lib/
│   │   ├── utils.ts         # Utility functions
│   │   ├── design-system.ts # Design system tokens
│   │   └── themes.ts        # Theme color definitions (light gradients)
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions (with ThemeColor)
│   ├── server.ts            # Express backend API
│   ├── App.tsx              # App root with static bg-gray-50 background
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles with CSS animations
├── package.json
├── tsconfig.json
├── vite.config.ts
├── tailwind.config.js
└── postcss.config.js
```

## API Endpoints

### POST `/api/chat`
- Handles chat messages
- Uses GPT-5 for responses
- Request: `{ messages: Array<{ role, content }> }`
- Response: `{ message: string }`

### POST `/api/vibe-coder`
- Handles code generation requests with enhanced system prompt
- Elite AI generates production-ready code with polish and best practices
- Automatically extracts code blocks from responses
- Request: `{ messages: Array<{ role, content }> }`
- Response: `{ message, code, fileName, language }`

## Environment Variables

- `OPENAI_API_KEY` - OpenAI API key (managed by Replit integration)

## Running the Application

The application runs two concurrent processes:

1. **Backend API**: `npm run server` (port 3001)
2. **Frontend**: `npm run dev` (port 5000)

Both are configured as workflows and start automatically.

## Recent Changes
- November 16, 2025: Initial project creation with all three core modes
- November 17, 2025 (Morning): Major desktop application redesign and comprehensive UI fixes
  - **Vertical Dock Navigation:**
    - Apple-style vertical dock with magnification
    - Faster animations (150ms) for snappy, responsive feel
    - White background with black icons for active state (iOS-like)
    - Fixed label cutoff with proper tooltip positioning
- November 17, 2025 (Midday): iOS/AI aesthetic improvements
  - **iOS-like Input Design:**
    - Bottom-docked input bars with backdrop blur
    - Rounded corners (2xl) for modern mobile feel
    - Clean, minimal design without visual clutter
  - **Bottom-Docked Input Bars:**
    - Moved input bars to bottom of screen for all interfaces
    - Fixed positioning with proper z-index layering
    - Left margin (ml-20) to account for vertical dock
    - Messages container has bottom padding to prevent content overlap
- November 17, 2025 (Final - Lightweight & Presentable): Complete transformation to static light theme
  - **Completely Static Background:**
    - Removed ALL animated orbs (including react-ai-orb library usage)
    - Removed all mesh gradients and floating particles
    - Simple bg-gray-50 static background - no animations whatsoever
    - Eliminated all GPU-intensive effects for lightweight performance
  - **Light Theme Throughout:**
    - Updated all 6 themes to use light gradients (from-X-50 to-Y-50)
    - Changed all text to appropriate light theme colors (gray-900/gray-600)
    - Updated message bubbles to bg-white/90
    - Updated all backgrounds to light gray (50-100 range)
    - High contrast for accessibility
  - **Icon-Based Visuals:**
    - ChatInterface uses Sparkles icon in gradient circle instead of orb
    - VoiceCallInterface uses Phone/Mic icons with CSS-only pulse
    - Simple, clean visuals with minimal animations
  - **Performance Optimizations:**
    - Removed all Math.random() calls in render trees
    - CSS-only animations for all effects (simple-pulse keyframe)
    - Removed unused OrbWrapper component and imports
    - Cleaned up all console.log statements
    - Optimized for consistent 60fps performance
  - **Error Handling & Polish:**
    - Comprehensive error handling for /api/chat and /api/vibe-coder
    - User-friendly error messages for network issues and API failures
    - Accessible focus states with aria-labels throughout
    - Professional, lightweight UI ready for investor presentations
    - No TypeScript errors, clean codebase

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode + settings
4. **Animation Strategy**: CSS-only keyframes for minimal performance impact, no JavaScript animations
5. **Styling Approach**: Tailwind CSS with light theme design system
6. **Navigation Pattern**: Apple-style vertical dock with magnification effects and glassmorphism
7. **Theme Architecture**: Centralized theme management with 6 light color themes
8. **No Background Animations**: Completely static bg-gray-50 for lightweight, presentable design
9. **Input Design**: Bottom-docked auto-resize textarea with iOS-like styling for easy access
10. **Enhanced AI Prompts**: Elite system prompts for Vibe Coder to generate professional code
11. **Icon-Based Design**: Simple icons with CSS animations instead of heavy orb components
12. **Performance-First**: Static background, CSS-only animations, no GPU-intensive effects, 60fps guarantee

## Future Enhancements
- Implement actual voice call functionality with OpenAI Realtime API
- Add live preview for Vibe Coder generated code
- Implement code execution in sandboxed environment
- Add user authentication and conversation history persistence
- Support for multiple AI model providers
- Additional theme customization options

## User Preferences
- Professional, lightweight aesthetic
- Static, clean background with no animations
- Light theme for better readability and presentation
- Multiple interaction modes for different use cases
- Minimal, iOS-like design language
- Maximum performance and responsiveness
