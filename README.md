# 📋 SmartDesk

A productivity-focused mobile application for managing tasks and projects, built with **React Native** and **Expo**. SmartDesk provides a clean, intuitive interface to organize your work with real-time cloud sync, smart notifications, and theme customization.

---

## ✨ Features

### Task Management
- **Create, edit, and delete tasks** with title, description, priority (Low / Medium / High), and status (To Do / In Progress / Done)
- **Due dates** with automatic reminder notifications scheduled 1 hour before deadline
- **Swipe-to-delete** gesture support with animated task cards
- **Assign tasks to projects** for organized tracking

### Project Management
- **Create and manage projects** to group related tasks
- **Project detail view** with associated task counts and quick navigation
- **Delete projects** with a single tap

### Dashboard
- **At-a-glance overview** with animated stat cards showing task counts by status and priority
- **Recent tasks feed** displaying the latest 5 tasks with priority indicators and due dates
- **Project summary** showing top projects with task counts
- **Pull-to-refresh** for instant data sync
- **Personalized greeting** based on time of day and user profile

### Authentication
- **Email/password sign-up and sign-in** powered by Supabase Auth
- **Persistent sessions** with automatic token refresh
- **User profiles** with full name and avatar support

### Theming
- **Light, Dark, and System** theme modes
- Theme preference **persisted locally** via AsyncStorage
- Seamless transitions between themes across all screens

### Notifications
- **Scheduled task reminders** (1 hour before due date)
- **Android notification channel** support with custom vibration and accent color
- **Manage reminders** from Settings — view active count and cancel all

---

## 🛠 Tech Stack

| Layer            | Technology                                                    |
|------------------|---------------------------------------------------------------|
| **Framework**    | React Native 0.83 + Expo SDK 55                              |
| **Language**     | TypeScript 5.9                                                |
| **State**        | Redux Toolkit + React-Redux                                   |
| **Backend**      | Supabase (Auth, PostgreSQL, Row-Level Security)               |
| **Navigation**   | React Navigation 7 (Drawer + Bottom Tabs + Native Stack)      |
| **Forms**        | React Hook Form + Yup validation                              |
| **Animations**   | React Native Reanimated 4 + Animated API                      |
| **Notifications**| Expo Notifications + Expo Device                              |
| **Storage**      | AsyncStorage (theme), Expo Secure Store (tokens)              |

---

## 📁 Project Structure

```
SmartDesk/
├── App.tsx                        # Root component with Redux Provider
├── index.ts                       # Entry point
├── app.json                       # Expo configuration
├── src/
│   ├── components/                # Reusable UI components
│   │   └── SwipeableTaskCard.tsx   # Swipe-to-delete task card
│   ├── constants/                 # Theme definitions, colors
│   ├── features/                  # Redux slices (feature-based)
│   │   ├── auth/authSlice.ts      # Authentication state & thunks
│   │   ├── tasks/tasksSlice.ts    # Task CRUD operations
│   │   ├── projects/projectsSlice.ts  # Project CRUD operations
│   │   └── theme/themeSlice.ts    # Theme mode management
│   ├── hooks/                     # Custom hooks
│   │   ├── useTheme.ts            # Theme resolution hook
│   │   └── useNotifications.ts    # Notification setup hook
│   ├── lib/                       # External service clients
│   │   ├── supabase.ts            # Supabase client instance
│   │   └── notifications.ts      # Notification scheduling utilities
│   ├── navigation/                # Navigation configuration
│   │   ├── RootNavigator.tsx      # Auth gate + session listener
│   │   ├── AppDrawerNavigator.tsx # Drawer layout
│   │   ├── AppTabNavigator.tsx    # Bottom tab bar
│   │   ├── ProjectsNavigator.tsx  # Projects stack
│   │   └── TasksNavigator.tsx     # Tasks stack
│   ├── screens/                   # Application screens
│   │   ├── Auth/                  # SignInScreen, SignUpScreen
│   │   ├── Dashboard/             # DashboardScreen
│   │   ├── Projects/              # ProjectList, ProjectDetail, CreateProject
│   │   ├── Tasks/                 # TaskList, TaskDetail, CreateTask
│   │   └── Settings/              # SettingsScreen
│   ├── store/                     # Redux store configuration
│   ├── types/                     # TypeScript type definitions
│   └── utils/                     # Utility functions
└── assets/                        # App icons, splash screen
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** or **yarn**
- **Expo CLI** — `npm install -g expo-cli`
- **Android Studio** (for Android builds) or **Xcode** (for iOS)

### Installation

```bash
# Clone the repository
git clone https://github.com/kaiwalyap/SmartDesk.git
cd SmartDesk

# Install dependencies
npm install
```

### Environment Setup

Create a `.env` file in the project root with your Supabase credentials:

```env
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
```

### Running the App

```bash
# Start the Expo development server
npm start

# Run on Android
npm run android

# Run on iOS
npm run ios
```

### Building the APK

```bash
# Generate a production APK using local Build
npx expo prebuild
cd android
./gradlew assembleRelease # bash
gradlew assembleRelease # powershell
```

---

## 🏗 Architecture

SmartDesk follows a **feature-based architecture** with clear separation of concerns:

```
┌─────────────────────────────────────┐
│            Screens (UI)             │
├─────────────────────────────────────┤
│         Navigation Layer            │
│  (Drawer → Tabs → Stack navigators) │
├─────────────────────────────────────┤
│     Redux Store (State Mgmt)        │
│  auth │ tasks │ projects │ theme    │
├─────────────────────────────────────┤
│      Supabase Client (Backend)      │
│   Auth  │  Database  │  RLS         │
└─────────────────────────────────────┘
```

- **Screens** dispatch async thunks and read state via typed selectors
- **Redux slices** handle all async operations (CRUD) via `createAsyncThunk`
- **Supabase** serves as both the authentication provider and the PostgreSQL database with Row-Level Security
- **Navigation** uses a conditional auth gate — authenticated users see the main app, others see sign-in/sign-up

---

## 📄 License

This project is for personal/educational use.