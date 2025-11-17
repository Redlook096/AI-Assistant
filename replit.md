# AI Assistant - Next Generation AI Platform

## Overview
A professional, iOS-like AI assistant application powered by OpenAI's GPT-5 model. This application features a cinematic intro, multiple interaction modes, and cutting-edge UI/UX design with smooth animations and transitions.

## Key Features

### 1. **Chat Interface**
- Full conversational AI powered by GPT-5
- Beautiful animated AI orb (compact 1.5x size) from react-ai-orb library
- Markdown support with refined syntax highlighting for code
- Smooth animations and refined message bubbles
- Message history tracking with compact input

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

### 4. **Cinematic Intro**
- 4-second animated intro sequence with 50+ particle effects
- Seamless orb transition - moves into position instead of fading away
- Dynamic aurora gradient backgrounds matching selected theme
- Professional branding with smooth animations
- Orb gracefully transitions from center to sidebar area

### 5. **Professional Desktop UI**
- Sleek vertical sidebar navigation (80px) with icon-based interface
- Refined, compact element sizing optimized for desktop applications
- Glassmorphism effects with subtle backdrop blur throughout
- Fully responsive design that adapts to all screen sizes
- Dark mode optimized with customizable gradient themes
- Professional animations and micro-interactions
- Consistent design system with refined spacing and colors
- Compact input component with auto-resize and subtle styling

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
│   │   ├── CustomOrb.tsx          # Custom 12-layer gradient orb component
│   │   ├── CinematicIntro.tsx    # 6-second cinematic intro
│   │   ├── MainApp.tsx           # Main layout with sidebar
│   │   ├── Sidebar.tsx           # Vertical navigation sidebar
│   │   ├── ChatInterface.tsx     # AI chat with compact input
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
- November 17, 2025: Major desktop application redesign and comprehensive UI fixes
  - Replaced bottom dock with vertical sidebar navigation
  - Redesigned all inputs to compact, refined component
  - Reduced element sizes throughout for desktop app aesthetic
  - Removed header for cleaner, more immersive experience
  - Enhanced cinematic intro with 50+ particles and theme support
  - Polished spacing, sizing, and typography for professional desktop feel
  - **Custom Orb System (November 17, 2025 final):**
    - Replaced react-ai-orb library with custom CSS-based orb component
    - Built CustomOrb.tsx with 12 animated gradient layers:
      - Uses ALL 17 theme palette colors comprehensively
      - Multiple blend modes (overlay, screen, lighten) for depth
      - Varied blur effects (md, lg, xl, 2xl) for richness
      - Staggered animations (2.7s to 8s) for organic movement
    - Orb architecture:
      - Horizontally centered at all times using flexbox (never moves, only scales)
      - Scales from 0 → 2.5x (intro) → 0.54x (main app)
      - Smooth transitions with custom easing curves
    - Enhanced cinematic intro (6 seconds):
      - 16 animated radial gradient pulses
      - Large rotating gradient circle
      - 40 floating particles
      - Vertical edge lines
      - "AI" text with letter-spacing animation (text-8xl/9xl, font-thin)
      - Decorative lines and pulsing dot
      - "ASSISTANT" subtitle
      - "POWERED BY GPT-5" footer
    - Z-index layering: Background (z-0) → Orb (z-10) → Intro (z-20) → Main App (z-30)
    - Production-ready and architect-approved

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode + settings
4. **Animation Strategy**: Framer Motion for smooth, performant animations and transitions
5. **Styling Approach**: Tailwind CSS with refined spacing for desktop application feel
6. **Navigation Pattern**: Vertical sidebar (80px) with icon-based navigation
7. **Theme Architecture**: Centralized theme management with 6 color options affecting orb and background
8. **Intro Transition**: Seamless orb movement from center to sidebar using exit animations
9. **Input Design**: Compact, auto-resize textarea with subtle styling for desktop UX
10. **Enhanced AI Prompts**: Elite system prompts for Vibe Coder to generate professional code
11. **Custom Orb Implementation**: CSS-based 12-layer gradient orb with full theme palette integration, replacing react-ai-orb for better control and z-index management
12. **Orb Centering**: Pure flexbox centering ensures orb stays horizontally centered while scaling smoothly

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
