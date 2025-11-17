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
- **Cinematic Intro:** 4-stage animation with smooth orb choreography and production-quality typography.
- **Navigation:** Apple-style vertical dock with magnification, glassmorphism, and icon-based navigation.
- **Input Design:** Bottom-docked, iOS-like input bars with auto-resize textareas and glassmorphic styling.
- **Theming:** Centralized `OrbContext` providing 6 light themes, comprehensive orb customization, and advanced settings (glass intensity, animation speed, font).
- **Aesthetics:** High contrast, WCAG AA compliant light theme with `gray-900` text, dynamically styled glassmorphic elements, and theme-aware gradients.
- **Animations:** Extensive use of Framer Motion for transitions, micro-interactions, message reveals, and tab switches, all scalable via a global animation speed setting. Parallax orb effects add depth.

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
- **Customizable Orbs:** `react-ai-orb` integration with 6 presets, adjustable speed and opacity, and live previews.
- **Theme Customization:** Comprehensive settings for appearance, orb characteristics, and advanced UI elements (glass intensity, animation speed, font family/size).

## External Dependencies
- **OpenAI API:** Used for powering the GPT-5 conversational AI (Chat interface) and elite code generation (Vibe Coder).
- **react-ai-orb:** A third-party library for rendering and customizing the animated background orbs.
- **Radix UI:** A library providing accessible and unstyled components (Tabs, Switch, Slider) for building the UI.
- **Lucide React:** A collection of open-source icons used throughout the application.
- **React Markdown:** Used for rendering Markdown content within the chat interface.