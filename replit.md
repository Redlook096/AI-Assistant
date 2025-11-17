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
- 6-second animated intro with dramatic particle explosion effect
- **150 glowing particles** emerge from random positions (500-1400px radius)
- Particles converge toward center with staggered timing and color shifts (cyan → purple → white)
- Massive explosion flare (h-96 w-96 with 80px blur) at convergence moment
- Particles burst outward then dissipate as main orb becomes visible
- **Only ONE orb** - the persistent main orb scales from 2.5x (intro) → 0.54x (main app)
- Enhanced particle visibility: 12-36px size, 3-layer glowing box shadows, radial gradients
- All text elements: "AI" (text-8xl), "ASSISTANT", "POWERED BY GPT-5"
- Proper z-index layering: particles/explosion (z-10) → text (z-30)
- Dynamic aurora gradient backgrounds matching selected theme

### 5. **Professional Desktop UI**
- **Vertical Dock Navigation** (Apple-style):
  - Positioned on left side with glassmorphism (bg-white/10, backdrop-blur-sm)
  - Apple-style magnification on hover (64px → 72px)
  - 4 navigation icons: MessageSquareText, PhoneCall, Sparkles, Sliders
  - Active state with purple gradient indicator
  - z-index 40 ensures visibility above all content
- Refined, compact element sizing optimized for desktop applications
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
│   │   ├── CinematicIntro.tsx    # 6-second cinematic intro with converging particles
│   │   ├── MainApp.tsx           # Main layout with vertical dock
│   │   ├── VerticalDock.tsx      # Apple-style dock with magnification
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
  - **Vertical Dock Navigation (Final):**
    - Replaced sidebar with Apple-style vertical dock
    - Created dock.tsx UI component with vertical orientation support
    - Built VerticalDock.tsx with magnification effect (64px → 72px on hover)
    - 4 navigation icons: MessageSquareText (Chat), PhoneCall (Voice), Sparkles (Vibe Coder), Sliders (Settings)
    - Glassmorphism styling: bg-white/10, backdrop-blur-sm, border
    - Active state with purple gradient indicator
    - Positioned left side with z-40 for visibility
  - **Enhanced Cinematic Intro (November 17, 2025 - Latest):**
    - Removed all decorative circles - ONLY main persistent orb visible
    - 150 large glowing particles (12-36px) emerge from random polar coordinates
    - Particles converge to center with color shifts (cyan → purple → white)
    - Dramatic explosion flare with 3-layer box shadows and radial gradients
    - Particles burst outward 100-300px then dissipate
    - Main orb (from App.tsx) scales 2.5x → 0.54x during intro
    - Proper z-index layering: particles/explosion (z-10) → text (z-30) → dock (z-40)
    - All text elements: "AI", "ASSISTANT", "POWERED BY GPT-5"
    - Seamless 6-second intro with smooth orb scale transition
  - **Custom Orb System:**
    - Custom CSS-based 12-layer gradient orb component
    - Uses all 17 theme palette colors with varied blend modes and blur effects
    - Horizontally centered at all times using flexbox
    - Scales from 2.5x (intro) → 0.54x (main app) with smooth transitions
  - **UI Polish:**
    - Added overflow-x: hidden to html/body in index.css
    - No horizontal scroll across all screen sizes
    - Refined spacing, typography, and desktop aesthetic
    - Production-ready and architect-approved

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode + settings
4. **Animation Strategy**: Framer Motion for smooth, performant animations and transitions
5. **Styling Approach**: Tailwind CSS with refined spacing for desktop application feel
6. **Navigation Pattern**: Apple-style vertical dock with magnification effects and glassmorphism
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
