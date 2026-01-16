# Spark Save

## Overview

Spark Save is a React Native/Expo mobile application for personal savings tracking. It helps users visualize progress toward financial goals with an animated liquid progress indicator. The app allows users to set savings goals, add deposits with optional notes, and view transaction history grouped by time periods.

Key features include:
- Customizable savings goals with name and target amount
- Animated liquid-fill circular progress visualization
- Quick-add money buttons and custom amount input
- Transaction history with time-based grouping (Today, Yesterday, This Week, etc.)
- Recent notes dropdown for quick deposit categorization
- Dark/light theme support

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React Native with Expo SDK 54 (new architecture enabled)
- **Navigation**: React Navigation with native stack and bottom tab navigators
- **State Management**: TanStack React Query for server state, React useState for local state
- **Animations**: React Native Reanimated for fluid animations (liquid progress, transitions)
- **Styling**: StyleSheet API with a centralized theme system in `client/constants/theme.ts`
- **Local Storage**: AsyncStorage for persisting savings data locally on device

### Project Structure
```
client/           # React Native frontend
  ├── components/ # Reusable UI components
  ├── screens/    # Screen components
  ├── navigation/ # Navigation configuration
  ├── hooks/      # Custom React hooks
  ├── lib/        # Utilities (storage, API client)
  └── constants/  # Theme and configuration
server/           # Express.js backend
shared/           # Shared types and database schema
```

### Backend Architecture
- **Framework**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM
- **Schema**: Defined in `shared/schema.ts` using Drizzle's type-safe schema builder
- **Current State**: Basic user schema exists; savings-related endpoints not yet implemented (data currently stored client-side via AsyncStorage)

### Path Aliases
- `@/` → `./client/`
- `@shared/` → `./shared/`

### Design Patterns
- **Component Structure**: Themed components (`ThemedText`, `ThemedView`) wrap base components with theme awareness
- **Error Handling**: ErrorBoundary class component at app root with ErrorFallback UI
- **Theme System**: Centralized colors, typography, spacing, and border radius constants with light/dark mode support

## External Dependencies

### Core Services
- **Database**: PostgreSQL (configured via `DATABASE_URL` environment variable)
- **ORM**: Drizzle ORM with drizzle-zod for schema validation

### Key Libraries
- **UI/UX**: expo-blur, expo-haptics, expo-image, react-native-svg
- **Fonts**: @expo-google-fonts/nunito
- **Storage**: @react-native-async-storage/async-storage
- **Keyboard Handling**: react-native-keyboard-controller

### Development Environment
- **Runtime**: Replit with special proxy configuration for Expo development
- **Build**: Custom build script (`scripts/build.js`) handles deployment domain detection
- **TypeScript**: Strict mode enabled with Expo's base config

### Environment Variables Required
- `DATABASE_URL`: PostgreSQL connection string
- `EXPO_PUBLIC_DOMAIN`: API server domain (auto-set on Replit)
- `REPLIT_DEV_DOMAIN`: Development domain (auto-set on Replit)