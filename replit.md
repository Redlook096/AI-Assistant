# AI Assistant - Next Generation AI Platform

## Overview
A professional, iOS-like AI assistant application powered by OpenAI's GPT-5 model. This application features a cinematic intro, multiple interaction modes, and cutting-edge UI/UX design with smooth animations and transitions.

## Key Features

### 1. **Chat Interface**
- Full conversational AI powered by GPT-5
- Beautiful animated AI orb from react-ai-orb library
- Markdown support with syntax highlighting for code
- Smooth animations and transitions
- Message history tracking

### 2. **Voice Call Mode**
- Interactive voice call interface with animated orb
- Orb responds to speech with dynamic size changes
- iOS-style dock with mute and hang up controls
- Visual feedback during conversation
- Call events tracked in chat (without full transcripts)

### 3. **Vibe Coder**
- Responsive split-screen interface (stacks vertically on mobile, side-by-side on desktop)
- Elite AI code generation with enhanced system prompt for professional, production-ready code
- AI automatically adds polish, micro-interactions, and details beyond basic requests
- Multiple file tabs for viewing different generated files
- Code syntax highlighting with beautiful theming
- Toggle between preview and code views

### 4. **Cinematic Intro**
- 4-second animated intro sequence with particle effects
- Smooth fade-in effects with animated AI orb
- Aurora gradient backgrounds
- Professional branding and presentation

### 5. **Professional UI**
- Authentic iOS-like design language with rounded corners and smooth animations
- Glassmorphism effects with backdrop blur throughout
- Bottom navigation dock (iOS-style) replacing traditional sidebar
- Fully responsive design optimized for mobile, tablet, and desktop
- Dark mode optimized with beautiful gradients
- Professional animations and micro-interactions
- Consistent design system with tokens for spacing, colors, and effects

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
│   │   ├── ui/          # Reusable UI components (dock, tabs, ai-input)
│   │   ├── CinematicIntro.tsx
│   │   ├── MainApp.tsx
│   │   ├── NavigationDock.tsx
│   │   ├── ChatInterface.tsx
│   │   ├── VoiceCallInterface.tsx
│   │   └── VibeCoderInterface.tsx
│   ├── lib/
│   │   ├── utils.ts         # Utility functions
│   │   └── design-system.ts # Design system tokens
│   ├── types/
│   │   └── index.ts         # TypeScript type definitions
│   ├── server.ts            # Express backend API
│   ├── App.tsx              # Main app component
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
- November 16, 2025: Initial project creation
- Implemented all three modes: Chat, Voice Call, and Vibe Coder
- Enhanced cinematic intro with particle effects and aurora gradients
- Integrated OpenAI GPT-5 API with improved system prompts
- Created authentic iOS-style UI with bottom navigation dock
- Implemented fully responsive design for mobile, tablet, and desktop
- Added design system tokens for consistent styling
- Enhanced Vibe Coder with elite AI prompt for production-quality code generation

## Architecture Decisions

1. **Separate Backend**: Using Express for API calls to keep OpenAI key secure
2. **GPT-5 Model**: Using the latest model (released August 7, 2025)
3. **Component Architecture**: Modular components for each feature mode
4. **Animation Strategy**: Framer Motion for smooth, performant animations
5. **Styling Approach**: Tailwind CSS with design system tokens for consistency
6. **Navigation Pattern**: Bottom dock navigation (iOS-style) for intuitive mobile-first UX
7. **Responsive Strategy**: Mobile-first design with breakpoints at lg (1024px)
8. **Enhanced AI Prompts**: Elite system prompts for Vibe Coder to generate professional code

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
