# AI Assistant - Next Generation AI Platform

## Overview
This project is a professional, cinematic desktop AI assistant application leveraging OpenAI's GPT-5. It offers three core interaction modes (Chat, Voice Call, Vibe Coder), features customizable animated orbs, a comprehensive theme system, and robust settings. The application is designed with a "million-dollar AI startup" aesthetic, incorporating an iOS-like design, smooth animations, and high-contrast accessibility. It is 100% portable, designed to run on any hosting platform without Replit-specific dependencies, and aims to provide an engaging, memorable user experience.

## User Preferences
- Professional, presentable aesthetic (million-dollar AI startup quality)
- Cinematic intro sequence with smooth orb transitions
- Fully customizable animated orbs with live previews
- Multiple interaction modes for different use cases (Chat, Voice, Code)
- High contrast, accessible design (WCAG AA compliant)
- iOS-like design language with smooth animations
- Real-time customization with immediate visual feedback
- Settings persistence across sessions
- Desktop application feel (not website)
- Portable to any hosting platform
- 100% functional features

## System Architecture
The application utilizes a React 18 frontend with TypeScript, Vite for bundling, and Tailwind CSS for styling. Animations are handled by Framer Motion, complemented by `react-ai-orb` for background effects and Radix UI for accessible components. The UI features a vertical dock navigation inspired by Apple's design, iOS-like bottom-docked input bars, and a high-contrast light theme with pervasive glassmorphism. All UI elements respond dynamically to theme and animation speed settings, providing a consistent and customizable user experience. A separate Express.js backend handles secure OpenAI API interactions. Architectural decisions prioritize modularity, performance, and portability, ensuring the application is production-ready and easily deployable.

### UI/UX Decisions
- **Horizontal 3-Orb Layout:** Cinematic orb display with center orb (1000px) and side orbs (600px) arranged horizontally across the screen with enhanced parallax effects (varying intensities: 1x center, 0.5x sides) for visual depth. Orbs always render with minimum 20% opacity to prevent invisible states.
- **Cinematic Intro:** 5-stage animation sequence - center orb grows from scale 0.3 to 1.0, side orbs slide horizontally from center outward (±200px initial offset) into final positions, creating smooth horizontal "going" motion. All 3 orbs remain visible as intro fades, ensuring seamless transition to main app without orb disappearance or position snap.
- **Navigation:** Apple-style vertical dock with magnification (80px panel width to accommodate scaled icons), glassmorphism, and icon-based navigation.
- **Input Design:** Bottom-docked, iOS-like input bars with auto-resize textareas and glassmorphic styling.
- **Theming:** Centralized `OrbContext` providing 6 light themes, comprehensive orb customization, and advanced settings (glass intensity, animation speed, font) with opacity clamping (min 0.2) to prevent invisible orbs from localStorage persistence.
- **Aesthetics:** High contrast, WCAG AA compliant light theme with `gray-900` text, dynamically styled glassmorphic elements (`.glass-light` for light backgrounds, `.glass-dark` for dark overlays), and theme-aware gradients.
- **Animations:** Extensive use of Framer Motion for transitions, micro-interactions, message reveals, and tab switches, all scalable via a global animation speed setting. Enhanced parallax orb effects with mouse tracking add interactive depth.

### Technical Implementations
- **Frontend:** React 18 with TypeScript, Vite, Tailwind CSS, Framer Motion, Radix UI, React Markdown, Lucide React, Inter Font.
- **Backend:** Express.js (Node.js) for secure API handling, `dotenv` for environment variables.
- **State Management:** `OrbContext` with lazy initialization, partial updates, and SSR-safe localStorage for settings persistence.
- **Styling:** Tailwind CSS with dynamic `getGlassStyle()` function for real-time glassmorphism adjustments.
- **API Integration:** Dedicated Express endpoints for chat and code generation, leveraging OpenAI's GPT-5 model.

### Feature Specifications
- **Chat Interface:** Full conversational AI with GPT-5, Markdown support, message history, and error handling.
- **Voice Call Mode:** UI-only implementation with interactive visuals and status indicators.
- **Vibe Coder:** Elite AI code generation with enhanced system prompts, split-screen interface, multiple file tabs, and syntax highlighting.
- **Customizable Orbs:** `react-ai-orb` integration (v1.0.13) with 6 presets, adjustable speed and opacity (minimum 20%), horizontal 3-orb layout, and live previews. Orbs use flat OrbPalette structure matching library API expectations.
- **Theme Customization:** Comprehensive settings for appearance, orb characteristics, and advanced UI elements (glass intensity, animation speed, font family/size). Includes opacity safeguards to maintain orb visibility.

## Recent Changes (November 20, 2025)
### Major UI/UX Overhaul - Production Polish
- **Enhanced Sidebar Collapse Button:** Completely redesigned with premium iOS animations
  - 48px size with gradient borders and pulsing ring effects
  - 180° rotation animation with scale transitions
  - Gradient overlay on hover with smooth color transitions
  - Elegantly attached to sidebar right edge with spring physics
  - Mutually exclusive slide animation with sidebar collapse
- **Home Page Layout Optimization:** Fixed orb overlap and improved responsive design
  - Replaced min-h-screen + mt-32 with pt-48 pb-24 for consistent spacing across viewports
  - Ensures no orb overlap on small screens (<900px tall) with larger 38% orb scale
  - Redesigned four card buttons with dark theme aesthetic:
    - Icons: Camera (Clone Screenshot), Figma (Import from Figma), Upload (Upload Project), Layout (Landing Page)
    - Dark gray backgrounds (gray-900/90) with subtle gradient overlays
    - Compact 4-column grid layout for cleaner presentation
    - Engaging hover animations with lift and scale effects
- **Orb Size Enhancement:** Increased from 0.22 to 0.38 scale (220px → 380px)
  - Positioned at -30% viewport height for optimal visibility
  - More prominent and engaging visual presence
  - Better balance with content and UI elements
- **Advanced Browser Features:** Full-featured AI-powered browser with professional capabilities
  - **Browsing History:** Persistent history tracking with timestamps and quick navigation
    - Stores up to 50 recent visits with URL, title, and timestamp
    - Side panel with elegant glassmorphic design
    - Click to revisit any historical page instantly
  - **Offline Dinosaur Game:** Fun Easter egg for offline moments
    - Full game loop with physics-based jumping mechanics
    - Score tracking with high score persistence
    - Keyboard (SPACE) and click controls
    - Game over screen with replay functionality
  - **Browser Settings Panel:** Comprehensive customization options
    - Default search engine selection (Google, Bing, DuckDuckGo)
    - Homepage URL configuration
    - History tracking toggle for privacy control
    - Clean iOS-style toggle switches
  - **Panel Management:** Mutually exclusive panels prevent layout conflicts
    - Only one panel (AI, History, Settings) active at a time
    - Smooth spring animations for panel transitions
    - Consistent 300-350px panel widths for optimal readability
- **Animation & UX Polish:** All interactions refined for iOS-quality feel
  - Smooth spring physics throughout (stiffness: 260-300, damping: 20-30)
  - Consistent hover/tap feedback on all interactive elements
  - Glassmorphic styling adapted for dark/light modes
  - Professional shadow effects and depth layering

### Technical Implementation
- Updated ChatInterface with responsive padding system (pt-48 pb-24)
- Enhanced VerticalDock with relative positioning for integrated toggle button
- Redesigned SidebarToggle with 48px size, rotation animations, and pulsing effects
- Increased OrbHost docked scale to 0.38 with adjusted y-positioning
- Implemented BrowserInterface with full history, settings, and game state management
- Created DinosaurGame component with game loop, physics, and score persistence
- Added mutual exclusivity logic for browser panel toggles
- All components maintain theme-awareness and accessibility standards

## Recent Changes (November 19, 2025)
### Professional Production-Ready Release
- **OpenAI Integration:** Fully integrated OpenAI API throughout all features (Chat, Vibe Coder) with proper error handling and streaming responses
- **Dark/Light Mode System:** Complete dark mode implementation with:
  - Context-based theme management (`isDarkMode` in OrbContext)
  - HTML class toggling for global dark mode state
  - Adaptive glassmorphism (lighter in dark mode, darker in light mode)
  - All components updated for full dark/light support
- **Simplified Settings UI:** Redesigned to minimalist iOS style with only essential controls:
  - Theme Mode toggle (Dark/Light with smooth transitions)
  - Orb Type selector (Custom CSS vs React AI Orb)
  - Orb Style presets with live visual previews
  - Removed clutter and advanced settings for cleaner UX
- **Professional Intro Animation:** Completely redesigned 3.3s sequence:
  - Blank screen start (0-0.8s) for dramatic impact
  - Smooth "AI" text fade-in with elegant animation (0.8-2.5s)
  - Seamless transition to docked state (2.5-3.3s)
  - Fixed orb sizing to consistent 80px for both Custom and React AI orbs
- **Sidebar Functionality:** Verified collapse/expand works perfectly (48px collapsed, 80px expanded with smooth transitions)
- **Production Polish:** All AI features tested and working, glassmorphic UI throughout, smooth animations, professional aesthetic

### Technical Implementation
- Updated OrbContext with `isDarkMode` state and `toggleTheme()` method
- Enhanced `getGlassStyle()` to adapt dynamically to dark/light modes
- Fixed all component dark mode styling (Chat, Settings, Dock, VoiceCall, VibeCoder)
- Standardized orb rendering at 80px for visual consistency
- Backend Express server properly configured with CORS and OpenAI integration
- Environment variable management with .env file (NOTE: .env in .gitignore but previously committed - see Security Alert below)

### Security Alert
**CRITICAL:** The .env file containing the OpenAI API key was previously committed to the repository. While it's now in .gitignore (preventing future commits), the key in git history is exposed. **Action Required:**
1. Rotate the OpenAI API key immediately at platform.openai.com
2. Update the new key in your .env file
3. Consider using git filter-branch or BFG Repo-Cleaner to remove .env from git history if sharing this repository

## Recent Changes (November 18, 2025)
### Major UI Overhaul & iOS/AI Polish
- **Removed Intro Text:** Intro animation now shows only animated orb (no "AI Assistant" text) per user feedback
- **Orb Sizing Fix:** Reduced docked orb scale from 0.15 to 0.07 (70px instead of 150px) for more appropriate size
- **New AI Chat Input:** Integrated modern iOS-style expandable input with animated placeholders, Think/Deep Search toggles
- **Settings Redesign:** Complete visual overhaul with lighter iOS liquid glass aesthetic - increased transparency, softer colors, gradient active states
- **Orb Type Selector:** Added UI toggle between Custom CSS Orb and React AI Orb (react-ai-orb library) in settings
- **Dock Improvements:** Reduced hover magnification (40→32) and distance (96→80) for subtler, more responsive interactions
- **Package Updates:** Installed `motion` package for advanced input animations

### Technical Fixes
- Fixed OrbHost auto-transition logic for when intro is skipped
- Improved spring physics configuration for smoother animations
- Updated getGlassStyle() for lighter, more iOS-like frosted glass effects
- Fixed TypeScript errors in new components (motion package type assertions)

## Recent Changes (November 17, 2025)
### Horizontal Orb Implementation
- **OrbCanvas.tsx:** Refactored to horizontal 3-orb layout - center orb (1000px) flanked by side orbs (600px) with edge overflow for dramatic effect. Enhanced parallax with differentiated intensities and mouse tracking (30px range). Removed enabled check to ensure orbs always render.
- **CinematicIntro.tsx:** Updated to 5-stage animation - center orb grows (800ms), text appears (2200ms), side orbs slide in horizontally from center (3500ms with ±200px offset), text fades (4800ms), intro completes (5500ms). Side orbs use horizontal slide animation creating "going horizontal" visual effect.
- **OrbContext.tsx:** Added opacity clamping (minimum 0.2) in both loadSettings() and setOrbSettings() to prevent invisible orbs from localStorage persistence. This fixes blank screen issues caused by zero-opacity states.
- **CSS Utilities:** Created separate `.glass-light` (light bg, dark text) and `.glass-dark` (dark bg, light text) utilities to prevent regressions.
- **Dock Panel:** Increased width to 80px to properly contain magnified icons without clipping.

### Technical Debugging
- Verified react-ai-orb API: Uses `palette` prop (not `colorPalette`) with flat property structure matching our OrbPalette type.
- Confirmed correct palette format: mainBgStart/End, shadowColor1-4, shapeAStart/End, shapeBStart/Middle/End, etc.
- Architect identified root cause of invisible orbs: opacity: 0 from localStorage making WebGL canvases invisible while leaving UI intact.

## External Dependencies
- **OpenAI API:** Used for powering the GPT-5 conversational AI (Chat interface) and elite code generation (Vibe Coder).
- **react-ai-orb:** A third-party library for rendering and customizing the animated background orbs.
- **Radix UI:** A library providing accessible and unstyled components (Tabs, Switch, Slider) for building the UI.
- **Lucide React:** A collection of open-source icons used throughout the application.
- **React Markdown:** Used for rendering Markdown content within the chat interface.