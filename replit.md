# AI Assistant - Next Generation AI Platform

## Overview
A professional AI assistant application powered by OpenAI's GPT-5 model. Features three core interaction modes (Chat, Voice Call, Vibe Coder), beautiful animated orbs from react-ai-orb library, customizable themes, and fully customizable orb settings. Optimized for professional presentations with high contrast, accessible design.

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
- Lightweight performance

### 3. **Vibe Coder**
- Compact split-screen interface with refined spacing (stacks vertically on mobile)
- Elite AI code generation with enhanced system prompt for professional, production-ready code
- AI automatically adds polish, micro-interactions, and details beyond basic requests
- Multiple file tabs for viewing different generated files
- Compact code syntax highlighting with optimized font sizing
- Toggle between preview and code views with refined tabs
- Light theme with clean white/gray color scheme

### 4. **Animated Orbs (Customizable)**
- Beautiful animated orbs from react-ai-orb library (https://github.com/Steve0929/react-ai-orb.git)
- Fully customizable in Settings panel
- 6 preset palettes: Theme, Cosmic, Ocean, Forest, Sunset, Fire
- Adjustable animation speed (0.1 - 1.0)
- Adjustable opacity (0.1 - 0.8)
- Enable/disable toggle
- Settings persist across page reloads via localStorage
- Real-time visual updates

### 5. **Theme Customization**
- **Appearance Tab**: 6 beautiful light color themes
  - Purple Dream, Ocean Blue, Emerald Forest, Rose Gold, Violet Sunset, Amber Glow
  - Real-time theme switching affects UI accent colors and gradients
  - Visual theme preview cards with gradient backgrounds
- **Orbs Tab**: Complete orb customization
  - Preset selector with gradient previews
  - Speed and opacity sliders with real-time values
  - Enable/disable toggle
  - Live preview panel
- Settings persist via localStorage
- Seamless theme transitions throughout all interfaces

### 6. **Professional Desktop UI**
- **Vertical Dock Navigation** (Apple-style):
  - Positioned on left side with glassmorphism backdrop blur
  - Apple-style magnification on hover (64px → 72px)
  - 4 navigation icons: MessageSquareText, PhoneCall, Sparkles, Sliders
  - Active state with indigo-600 background and white icon
  - Faster animations (150ms duration) for snappy feel
  - Label tooltips with proper positioning (gray-900 bg, white text)
  - z-index 50 ensures labels are fully visible above all content
- **iOS-like Input Bar** (Bottom-Docked):
  - Fixed to bottom of screen for easy access
  - Light white/90 background with backdrop blur
  - Rounded 2xl corners for modern iOS aesthetic
  - Clean borders with focus ring
  - Indigo send button with white icon
  - Auto-resize textarea up to 120px height
  - Proper spacing (ml-20) to account for vertical dock
- **High Contrast Light Theme**:
  - Gray-900 text for headings, gray-700 for body text
  - White/90 message bubbles and cards
  - Gray-50/100 backgrounds for sections
  - WCAG AA compliant color combinations
  - Excellent readability and accessibility
- Refined, compact element sizing optimized for desktop applications
- Fully responsive design that adapts to all screen sizes
- Clean, professional appearance suitable for presentations

## Tech Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** for styling
- **react-ai-orb** for animated orb component
- **Framer Motion** for minimal animations
- **Radix UI** for accessible components (Tabs, Switch, Slider)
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
│   │   ├── ui/          # Reusable UI components (dock, tabs, sliders)
│   │   ├── MainApp.tsx           # Main layout with vertical dock
│   │   ├── VerticalDock.tsx      # Apple-style dock with magnification
│   │   ├── ChatInterface.tsx     # AI chat with iOS-like input
│   │   ├── VoiceCallInterface.tsx # Voice call simulation
│   │   ├── VibeCoderInterface.tsx # Code generation interface
│   │   ├── SettingsInterface.tsx  # Theme & orb customization
│   │   └── OrbCanvas.tsx         # Animated orb component wrapper
│   ├── contexts/
│   │   └── OrbContext.tsx        # Orb settings state management
│   ├── lib/
│   │   ├── utils.ts         # Utility functions
│   │   ├── design-system.ts # Design system tokens
│   │   ├── themes.ts        # Theme color definitions (light gradients)
│   │   └── orb-presets.ts   # Orb palette presets
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions (ThemeColor, OrbSettings, etc.)
│   ├── server.ts            # Express backend API
│   ├── App.tsx              # App root with OrbContext provider
│   ├── main.tsx             # Entry point
│   └── index.css            # Global styles with CSS animations
├── package.json
├── tsconfig.json
├── vite.config.ts         # React deduplication config
├── tailwind.config.js
└── postcss.config.js
```

## API Endpoints

### POST `/api/chat`
- Handles chat messages
- Uses GPT-5 for responses
- Request: `{ messages: Array<{ role, content }> }`
- Response: `{ message: string }`
- Comprehensive error handling with user-friendly messages

### POST `/api/vibe-coder`
- Handles code generation requests with enhanced system prompt
- Elite AI generates production-ready code with polish and best practices
- Automatically extracts code blocks from responses
- Request: `{ messages: Array<{ role, content }> }`
- Response: `{ message, code, fileName, language }`
- Comprehensive error handling

## Environment Variables

- `OPENAI_API_KEY` - OpenAI API key (managed by Replit integration)

## Running the Application

The application runs two concurrent processes:

1. **Backend API**: `npm run server` (port 3001)
2. **Frontend**: `npm run dev` (port 5000)

Both are configured as workflows and start automatically.

## Recent Changes

- **November 16, 2025**: Initial project creation with all three core modes
- **November 17, 2025 (Morning)**: Desktop application redesign
  - Apple-style vertical dock with magnification
  - Faster animations for snappy feel
  - iOS-like design language
- **November 17, 2025 (Midday)**: Light theme transformation
  - Converted from dark to light theme
  - Bottom-docked input bars
  - Static background for performance
- **November 17, 2025 (Evening - Major Update)**: Animated orbs with full customization
  - **Animated Orbs Integration:**
    - Installed react-ai-orb from GitHub
    - Created OrbCanvas component with memoization
    - Configured Vite for React deduplication (no hook conflicts)
    - Orbs render behind content with proper z-index
  - **Orb Customization System:**
    - Created OrbContext for state management
    - Implemented localStorage persistence with SSR-safe lazy initialization
    - Partial state updates prevent conflicts
    - Settings persist across page reloads
  - **Enhanced Settings Interface:**
    - Redesigned with Radix UI Tabs component
    - Appearance tab for theme selection
    - Orbs tab for complete orb customization
    - 6 preset palettes with gradient previews
    - Speed slider (0.1-1.0) with real-time value display
    - Opacity slider (0.1-0.8) with real-time value display
    - Enable/disable toggle
    - **LIVE orb previews** - Each preset card shows actual animated Orb component
  - **UI Improvements:**
    - Fixed sidebar label z-index clipping (increased to z-[9999])
    - Removed overflow clipping from dock containers
    - Improved color contrast throughout (WCAG AA compliant)
    - Indigo-600 active state for dock navigation
    - Gray-900 backgrounds for dock labels
    - High contrast text colors (gray-900/gray-700)
  - **Input Box Redesign:**
    - Converted from dark (zinc-900/80) to light (white) backgrounds
    - Added clear gray borders with indigo focus states
    - Dark text on light background for excellent readability
    - Indigo-themed send buttons
    - Professional, clean appearance
  - **Code Quality:**
    - No TypeScript errors
    - No console errors
    - Clean code structure
    - Proper memoization
    - Type-safe implementation
  - **Performance:**
    - Lazy state initialization prevents localStorage overwrites
    - Partial updates prevent state conflicts
    - React cache cleared and rebuilt
    - Smooth 60fps animations
    - SSR-safe implementation
    - Live orb previews optimized for minimal performance impact

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode + settings
4. **Animation Strategy**: react-ai-orb for beautiful animated backgrounds, CSS keyframes for UI animations
5. **Styling Approach**: Tailwind CSS with light theme design system
6. **Navigation Pattern**: Apple-style vertical dock with magnification effects and glassmorphism
7. **Theme Architecture**: Centralized theme management with 6 light color themes
8. **Orb Architecture**: Context-based state management with localStorage persistence
9. **State Management**: Lazy initialization, partial updates, SSR-safe localStorage access
10. **Input Design**: Bottom-docked auto-resize textarea with iOS-like styling for easy access
11. **Enhanced AI Prompts**: Elite system prompts for Vibe Coder to generate professional code
12. **Performance-First**: Memoized components, React deduplication, optimized rendering

## Future Enhancements
- Implement actual voice call functionality with OpenAI Realtime API
- Add live preview for Vibe Coder generated code
- Implement code execution in sandboxed environment
- Add user authentication and conversation history persistence
- Support for multiple AI model providers
- Additional orb animation presets and customization options
- Export/import settings feature

## User Preferences
- Professional, presentable aesthetic
- Customizable animated orbs
- Multiple interaction modes for different use cases
- High contrast, accessible design
- iOS-like design language
- Real-time customization with persistence
