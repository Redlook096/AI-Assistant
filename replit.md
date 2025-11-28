# AI Assistant - Next Generation AI Platform

## Overview
This project is a professional, cinematic desktop AI assistant application leveraging OpenAI's GPT-5. It offers three core interaction modes (Chat, Voice Call, Vibe Coder), features customizable animated orbs, a comprehensive theme system, and robust settings. The application is designed with a "million-dollar AI startup" aesthetic, incorporating an iOS-like design, smooth animations, and high-contrast accessibility. It is 100% portable, designed to run on any hosting platform without Replit-specific dependencies, and aims to provide an engaging, memorable user experience.

## Recent Changes
- **November 28, 2025:** Major UI redesigns for Vibe Coder and Settings:
  - **Vibe Coder:** Completely redesigned with lovable.dev-inspired layout:
    - Split-screen with chat panel on left (340px) and code/preview on right
    - Integrated chat bar with send button for seamless code generation prompts
    - Live preview bar at top with toggle between Preview and Code views
    - File browser sidebar integrated into code view with tab-based navigation
    - Responsive design with horizontal layout on desktop, vertical on mobile
    - Clean glassmorphic panels with smooth animations and transitions
  - **Settings:** Completely rebuilt with practical, project-focused features:
    - Removed: Orb type selection, Orb styles carousel, Orb size slider
    - Added: Animation speed control (0.5x - 2x multiplier), Font family toggle (Inter/System), Text size control (Compact/Comfortable)
    - Export settings to JSON for backup and sharing
    - Copy settings to clipboard for quick sharing
    - Clear chat history with confirmation dialog
    - Project info section explaining AI Assistant capabilities
    - Clean, organized layout with icon-based sections and smooth animations
  - **Sidebar:** Fixed hover and click detection for all navigation items (especially Settings)
- **November 20, 2025:** Completed comprehensive UI/UX polish for sellable product:
  - Restructured sidebar with collapse button integrated at top (top-4), improved vertical positioning (top: 40%)
  - Redesigned chat welcome screen with increased spacing (pt-[20vh]) and minimal iOS-like action cards with functional preset prompts
  - Implemented single slow intro animation (3.5s orbital) centered around orb, replacing multi-stage animation
  - Added dynamic orb visibility system via OrbContext with smooth fade-out on first message
  - Implemented background transition from gradient to solid (white/dark-gray) when orb disappears for chat-like aesthetic
  - Added restoration logic: orb and gradient return when chat becomes empty (chatMessages.length === 0)
  - Connected action card buttons to chat system for functional preset prompts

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
- **Cinematic Intro:** Single slow orbital animation (3.5s duration) centered around the orb with subtle pulse and glow effects. Clean, professional, and focused on the orb as the centerpiece. Orb remains visible throughout the intro sequence.
- **Dynamic Orb Visibility:** Orb smoothly fades out when first message is sent, creating a cleaner chat-focused interface. Background transitions from gradient to solid (white in light mode, gray-900 in dark mode) for traditional chat aesthetic. Orb and gradient automatically restore when chat is cleared or returns to empty state.
- **Navigation:** Apple-style vertical dock with magnification, glassmorphism, and icon-based navigation. Collapse button integrated at top of sidebar (top-4) with vertical positioning at 40% of screen height for optimal centering and accessibility when collapsed. Fixed z-index layering ensures all dock items remain clickable and hoverable.
- **Input Design:** Bottom-docked iOS-like input bars with auto-resize textareas and glassmorphic styling. Integrated into chat and vibe-coder interfaces for seamless interaction.
- **Theming:** Centralized `OrbContext` providing 6 light themes, comprehensive user preferences (animation speed, font family, font size), and advanced settings with opacity clamping. Context manages global showOrb state for seamless orb visibility control.
- **Aesthetics:** High contrast, WCAG AA compliant light theme with `gray-900` text, dynamically styled glassmorphic elements, and theme-aware gradients applied consistently across all interfaces.
- **Animations:** Extensive use of Framer Motion for transitions, micro-interactions, message reveals, tab switches, all scalable via global animation speed setting (0.5x to 2x multiplier). Enhanced parallax orb effects with mouse tracking.
- **Vibe Coder Interface:** Lovable.dev-inspired split-screen layout with left chat panel (340px) for prompts and messages, right code/preview panel with live toggle. File browser sidebar integrates file navigation with tab-based code viewing. Integrated chat input bar enables quick code generation requests. Responsive design adapts to mobile.
- **Settings Interface:** Practical, project-focused design with sections for Appearance (theme toggle, font family), Interface (text size, animation speed), and Preferences (export/copy settings, clear history). Removed orb customization in favor of user-centric controls. Icon-based buttons with glassmorphic styling for visual consistency.
- **Chat Welcome Screen:** Positioned with pt-[20vh] for optimal vertical spacing. Features minimal, monochrome iOS-like action cards with functional preset prompts. Cards use subtle borders, minimal shadows, and smooth hover transitions.
- **Sidebar Collapse Button:** Positioned independently at top of sidebar (top-4) with enhanced accessibility, smooth transitions, and z-index layering to ensure clickability when collapsed.
- **Production Polish:** Refined interactions with smooth spring physics, consistent hover/tap feedback, and adaptive glassmorphic styling optimized for a sellable, professional AI assistant product.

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