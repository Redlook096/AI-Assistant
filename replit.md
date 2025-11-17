# AI Assistant - Next Generation AI Platform

## Overview
A professional, iOS-like AI assistant application powered by OpenAI's GPT-5 model. This application features a beautiful animated orb from react-ai-orb library, multiple interaction modes, and cutting-edge UI/UX design optimized for performance and presentation. Clean, minimal interface with bottom-docked input bars and centered orb for maximum engagement.

## Key Features

### 1. **Chat Interface**
- Full conversational AI powered by GPT-5
- Beautiful animated AI orb from react-ai-orb library (https://github.com/Steve0929/react-ai-orb.git)
- Markdown support with refined syntax highlighting for code
- Smooth animations and refined message bubbles
- Message history tracking
- Bottom-docked iOS-like input bar for easy access
- Comprehensive error handling with user-friendly messages

### 2. **Voice Call Mode**
- Interactive voice call interface with animated orb
- Orb responds to speech with dynamic size changes (1.3-1.7x range)
- Compact control buttons for mute and hang up
- Visual feedback during conversation
- Refined status indicators

### 6. **Theme Customization**
- 6 beautiful color themes: Purple Dream, Ocean Blue, Emerald Forest, Rose Gold, Violet Sunset, Amber Glow
- Real-time theme switching affects orb gradient and background
- Seamless theme transitions throughout all interfaces
- Settings panel with visual theme preview cards
- Themes persist and affect cinematic intro

### 3. **Vibe Coder**
- Compact split-screen interface with refined spacing (stacks vertically on mobile)
- Elite AI code generation with enhanced system prompt for professional, production-ready code
- AI automatically adds polish, micro-interactions, and details beyond basic requests
- Multiple file tabs for viewing different generated files
- Compact code syntax highlighting with optimized font sizing
- Toggle between preview and code views with refined tabs

### 4. **Clean, Professional Background**
- Elegant gradient background that adapts to selected theme
- No distracting animations - focus on content and orb
- Optimized for 60fps performance and professional presentation
- Theme-based color gradients (from-gray-950 via-[theme]-950 to-black)

### 5. **Professional Desktop UI**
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
  - Dark zinc-900/80 background with backdrop blur
  - Rounded 2xl corners for modern iOS aesthetic
  - No distracting borders, focus ring with subtle white glow
  - White send button with black icon
  - Auto-resize textarea up to 120px height
  - Proper spacing (ml-20) to account for vertical dock
- **Centered Animated Orb**:
  - Beautiful react-ai-orb component properly centered
  - Memoized OrbWrapper for optimal performance
  - Theme-based color palette integration
  - No lag or performance issues
- Refined, compact element sizing optimized for desktop applications
- Fully responsive design that adapts to all screen sizes
- Clean, professional appearance suitable for presentations

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **Framer Motion** for animations
- **react-ai-orb** for the animated orb component
- **Radix UI** for accessible components
- **React Markdown** with syntax highlighting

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
│   │   └── themes.ts        # Theme color definitions
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions (with ThemeColor)
│   ├── server.ts            # Express backend API
│   ├── App.tsx              # App root with theme management
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles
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
- November 17, 2025 (Midday): Complete UI overhaul for iOS/AI aesthetic
  - **Replaced Custom Orb with react-ai-orb Library:**
    - Installed react-ai-orb from https://github.com/Steve0929/react-ai-orb.git
    - Removed CustomOrb.tsx and CinematicIntro.tsx
    - Created memoized OrbWrapper component for optimal performance
    - Single animated orb using react-ai-orb library (size 200, scale 0.6)
    - Orb palette matches theme colors from themes.ts
    - No intro animation - app loads directly to main interface
  - **iOS-like Input Design:**
    - Dark zinc-900/80 background with heavy backdrop blur
    - Removed all borders, using focus ring instead
    - White send button with black icon (iOS aesthetic)
    - Rounded corners (2xl) for modern mobile feel
    - Clean, minimal design without visual clutter
- November 17, 2025 (Latest - Presentation-Ready): Final performance and UX optimizations
  - **Simplified Background:**
    - Removed all animated mesh gradients and floating particles
    - Clean gradient background only - no distracting animations
    - Eliminated performance overhead for smooth 60fps
  - **Bottom-Docked Input Bars:**
    - Moved input bars to bottom of screen for all interfaces
    - Fixed positioning with proper z-index layering
    - Left margin (ml-20) to account for vertical dock
    - Messages container has bottom padding to prevent content overlap
  - **Performance Optimizations:**
    - Eliminated Math.random() calls in render trees
    - Replaced VoiceCallInterface pulse with CSS keyframe animations
    - Memoized all dynamic values with useMemo
    - Removed unused animation keyframes from index.css
  - **Error Handling & Polish:**
    - Added comprehensive error handling for /api/chat and /api/vibe-coder
    - User-friendly error messages for network issues and API failures
    - Accessible focus states with aria-labels throughout
    - Professional, clean UI ready for investor presentations

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode + settings
4. **Animation Strategy**: CSS keyframes for GPU-accelerated animations, minimal JavaScript state updates
5. **Styling Approach**: Tailwind CSS with refined spacing for desktop application feel
6. **Navigation Pattern**: Apple-style vertical dock with magnification effects and glassmorphism
7. **Theme Architecture**: Centralized theme management with 6 color options affecting orb and background
8. **No Intro Animation**: App loads directly to main interface for faster perceived performance
9. **Input Design**: Bottom-docked auto-resize textarea with iOS-like styling for easy access
10. **Enhanced AI Prompts**: Elite system prompts for Vibe Coder to generate professional code
11. **Orb Integration**: Memoized OrbWrapper component with react-ai-orb library for smooth rendering
12. **Performance-First**: Clean background, CSS animations, memoized values for 60fps guarantee

## Future Enhancements
- Implement actual voice call functionality with OpenAI Realtime API
- Add live preview for Vibe Coder generated code
- Implement code execution in sandboxed environment
- Add user authentication and conversation history persistence
- Support for multiple AI model providers
- Enhanced orb customization options

## User Preferences
- Professional, iOS-like aesthetic
- Smooth animations and transitions
- Multiple interaction modes for different use cases
- Clean, modern design language
