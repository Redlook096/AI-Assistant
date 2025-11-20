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
- **Horizontal 3-Orb Layout:** Professional orb display with reduced sizes for better balance - center orb (160px base) and side orbs (110px base) arranged horizontally with 0.85 multiplier, creating a subtle ambient background effect. Hero orb optimized at 300px. Enhanced parallax effects with mouse tracking (±12px). Orbs always render with minimum 20% opacity.
- **Cinematic Intro:** Simple, elegant fade-in animation (<1s) with "AI Assistant" title. Orb remains visible throughout, no complex phases or particle effects. Clean, professional first impression.
- **Navigation:** Apple-style vertical dock with magnification, glassmorphism, and icon-based navigation. Independent sidebar toggle button remains visible at fixed positions (16px collapsed, 92px expanded) with enhanced glow effects, ambient pulsing ring, and premium 52px sizing.
- **Input Design:** Bottom-docked, iOS-like input bars with auto-resize textareas and glassmorphic styling.
- **Theming:** Centralized `OrbContext` providing 6 light themes, comprehensive orb customization, and advanced settings with opacity clamping.
- **Aesthetics:** High contrast, WCAG AA compliant light theme with `gray-900` text, dynamically styled glassmorphic elements, and theme-aware gradients.
- **Animations:** Extensive use of Framer Motion for transitions, micro-interactions, message reveals, and tab switches, all scalable via a global animation speed setting. Enhanced parallax orb effects with mouse tracking.
- **Chat Welcome Text:** Positioned with pt-[32vh] and min-h-[75vh] to provide enhanced vertical spacing, creating a more balanced and professional layout with better use of screen real estate.
- **Sidebar Collapse Button:** Premium 52px button positioned independently from dock animation, featuring iOS animations, gradient borders, ambient glow ring, pulsing effects, and enhanced rotation on interaction.
- **Home Page Layout:** Optimized for responsive design, preventing orb overlap and featuring redesigned card buttons with dark theme aesthetic and hover animations.
- **Browser Features:** Includes persistent browsing history, an offline Dinosaur game, and a comprehensive settings panel with mutual exclusivity for active panels.
- **Production Polish:** Refined interactions with smooth spring physics, consistent hover/tap feedback, and adaptive glassmorphic styling. Orb sizes optimized for ambient effect (reduced ~30% from original).

### Technical Implementations
- **Frontend:** React 18 with TypeScript, Vite, Tailwind CSS, Framer Motion, Radix UI, React Markdown, Lucide React, Inter Font.
- **Backend:** Express.js (Node.js) for secure API handling, `dotenv` for environment variables.
- **State Management:** `OrbContext` with lazy initialization, partial updates, and SSR-safe localStorage for settings persistence.
- **Styling:** Tailwind CSS with dynamic `getGlassStyle()` function for real-time glassmorphism adjustments.
- **API Integration:** Dedicated Express endpoints for chat and code generation, leveraging OpenAI's GPT-5 model.
- **Theming:** `isDarkMode` state and `toggleTheme()` method in `OrbContext` with HTML class toggling for global dark mode.
- **Security:** `.env` file for environment variables, with a critical note on API key exposure in git history requiring rotation.

### Feature Specifications
- **Chat Interface:** Full conversational AI with GPT-5, Markdown support, message history, and comprehensive error handling.
- **Voice Call Mode:** UI-only implementation with interactive visuals and status indicators.
- **Vibe Coder:** Elite AI code generation with lovable.dev-inspired split-screen layout - chat/messages on left, code editor with file browser and live preview on right. Fully responsive with vertical stacking on mobile (<1024px). Auto-shows preview when code is generated, with toggle control for user preference.
- **Customizable Orbs:** `react-ai-orb` integration with 6 presets, adjustable speed and opacity, horizontal 3-orb layout, and live previews.
- **Theme Customization:** Comprehensive settings for appearance, orb characteristics, and advanced UI elements.
- **Browser Interface:** Implemented with full history tracking, browser settings, and an integrated Dinosaur Game.

## External Dependencies
- **OpenAI API:** Used for powering the GPT-5 conversational AI (Chat interface) and elite code generation (Vibe Coder).
- **react-ai-orb:** A third-party library for rendering and customizing the animated background orbs.
- **Radix UI:** A library providing accessible and unstyled components (Tabs, Switch, Slider) for building the UI.
- **Lucide React:** A collection of open-source icons used throughout the application.
- **React Markdown:** Used for rendering Markdown content within the chat interface.