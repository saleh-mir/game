# School Repository Guide for AI Agents

## Overview
The school repository is a **Nuxt 3 application** for language learning. It's a modern web application that provides interactive games and lessons to teach foreign languages to users. It runs as a standalone frontend application with server-side rendering capabilities.

## Key Characteristics

### Frontend Application
- **Standalone application** - Self-contained language learning platform
- **Modern architecture** - Built on Nuxt 4 with latest features
- **Client-side focused** - Interactive language games and exercises
- **Educational content** - Vocabulary, grammar, and conversational practice via games, etc

### Technology Stack
- **Nuxt 4** - Vue 3 framework with auto-imports
- **Nuxt UI 4** - UI components library (latest version)
- **Vue 3** - Composition API throughout
- **Pinia** - State management with persistence
- **TailwindCSS** - Styling with @nuxt/ui components
- **TypeScript** - Type safety throughout

## Important Notes

### State Management (Pinia Stores)

Whenever we create a new game, especially on a new page, make sure to create a new store for it.

All stores follow these patterns:
- Use Pinia with TypeScript
- State is typed with interfaces
- Actions handle async operations
- Getters compute derived state
- Store is auto-imported (no manual imports needed)


### Composables
- **useApi.ts** - API request helpers
- **notifications.ts** - Toast notification helpers
- **useKeyboardShortcuts.ts** - Global keyboard shortcuts

All composables follow Nuxt auto-import patterns:
- Defined in `composables/` directory
- Auto-imported in components
- Use TypeScript for type safety
- Return typed values

### Code Style
- Use Composition API with `<script setup lang="ts">`
- Use auto-imported composables (no manual imports for Nuxt/Vue)
- Follow existing component patterns
- Use @nuxt/ui components when available
- Don't write comments unless asked
- TypeScript interfaces for all data structures
- Consistent naming conventions (camelCase for variables, PascalCase for components)

### TypeScript Patterns
All data structures use TypeScript interfaces:
```typescript
interface MainState {
  isReady: boolean
  user: User | null
  settings: Settings
}

interface User {
  id: string
  name: string
  email: string
  nativeLanguage: string
  learningLanguages: string[]
}

interface VocabularyWord {
  id: string
  word: string
  translation: string
  pronunciation: string
  category: string
  difficulty: 'beginner' | 'intermediate' | 'advanced'
}

interface Lesson {
  id: string
  title: string
  language: string
  level: string
  words: VocabularyWord[]
  exercises: Exercise[]
}

interface Settings {
  theme: 'light' | 'dark'
  nativeLanguage: string
  learningLanguage: string
  audioEnabled: boolean
}
```

### UI Components (@nuxt/ui)
The application uses @nuxt/ui components. Common ones:
- `UButton`, `UInput`, `USelect`, `UModal`
- `UTable`, `UCard`, `UTabs`
- `UNotifications` for toast messages
- `UAlert`, `UBadge`, `UAvatar`
- `UAccordion`, `UDropdown`, `UPopover`

## File Structure
- `app/` - Application root directory
  - `app.vue` - Root application component
  - `assets/` - CSS, fonts, images, audio files
    - `css/` - Global styles
  - `pages/` - Route pages (file-based routing)
  - `components/` - Vue components
  - `stores/` - Pinia stores
  - `composables/` - Vue composables
  - `utils/` - Helper utilities
  - `types/` - TypeScript type definitions
- `public/` - Static files (audio pronunciations, images)
- `nuxt.config.ts` - Nuxt configuration

## Component Patterns

### Page Components
```typescript
<template>
  <div>
    <!-- content -->
  </div>
</template>

<script setup lang="ts">
const mainStore = useMainStore()
const route = useRoute()

const data = ref<DataType>()

const fetchData = async () => {
  // fetch logic
}

onMounted(() => {
  fetchData()
})
</script>
```

### Adding New Features
1. Create TypeScript interfaces in `types/` or at component level
2. Add Pinia stores if state management needed
3. Create composables for shared logic (audio playback, scoring, etc.)
4. Use @nuxt/ui components for UI
5. Follow existing naming and structure patterns
6. Include audio support for pronunciation practice
7. Ensure TypeScript type safety throughout

### State Management
- Use Pinia for persistent state
- Use refs/reactive for component-local state
- Store interfaces with state shape
- Actions for mutations and async operations
- Getters for computed values

### Styling
- Use TailwindCSS classes
- Leverage @nuxt/ui component props
- Follow existing color and spacing patterns
- Responsive design with Tailwind breakpoints
