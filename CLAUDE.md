# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Vue 3 admin web application for a hairdressing shop named "发美发". The application is currently in early development, featuring a login page with mock authentication. The project uses Vue 3 with Composition API, TypeScript, Vite, and Element Plus UI.

## Tech Stack

- **Framework**: Vue 3 (`<script setup>` SFCs)
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI Library**: Element Plus
- **State Management**: Pinia (installed, not yet configured)
- **Routing**: Vue Router
- **HTTP Client**: Axios (installed, not yet used)
- **Loading Indicators**: NProgress (installed, not yet used)
- **Styling**: SCSS (with global styles in `src/styles/global.scss`)
- **Package Manager**: pnpm (lock file indicates pnpm usage)

## Common Development Tasks

### Running the Development Server
```bash
pnpm dev
```
Starts the Vite dev server at `http://localhost:5173`.

### Building for Production
```bash
pnpm build
```
Runs `vue-tsc` for type checking and builds the project with Vite. Outputs to `dist/`.

### Previewing the Build
```bash
pnpm preview
```
Serves the built project locally for preview.

## Project Architecture

### Entry Points
- `src/main.ts`: Application entry point, registers Vue plugins (Element Plus, router)
- `src/App.vue`: Root component, renders `<RouterView />`

### Routing
- Router configuration in `src/router/index.ts`
- Currently only has a login route (`/login`) that redirects from root (`/`)
- Router sets document title with prefix "发美发 - ${title}"
- Uses HTML5 history mode (`createWebHistory`)

### Views & Components
- **Views**: Located in `src/views/`, currently only `Login.vue`
- **Components**: Reusable components in `src/components/`, currently only `HelloWorld.vue` (unused)

### Styling
- Global SCSS styles in `src/styles/global.scss`
- Component-scoped styles using `<style scoped lang="scss">`
- Uses CSS Grid, Flexbox, and modern CSS features

### State Management
- Pinia is installed but not yet configured
- No store modules exist yet

### API Integration
- Axios is installed but not yet configured
- Login page currently uses mock authentication with a timeout

## Key Conventions

1. **Chinese Language**: The UI uses Chinese text. Comments and strings are in Chinese.
2. **Shop Name**: The shop name "发美发" appears in document titles and the login page.
3. **Element Plus Components**: Use Element Plus components with proper TypeScript typing.
4. **TypeScript**: Strict TypeScript configuration with `strict: true` and unused variable checks.
5. **SCSS**: Use SCSS for styling with component-scoped styles.
6. **Script Setup**: Use Vue 3 `<script setup>` syntax for Single File Components.

## Directory Structure

```
admin-web/
├── src/
│   ├── assets/          # Static assets (images, fonts)
│   ├── components/      # Reusable Vue components
│   ├── views/           # Page-level Vue components
│   ├── router/          # Vue Router configuration
│   ├── styles/          # Global SCSS styles
│   ├── App.vue          # Root component
│   └── main.ts          # Application entry point
├── public/              # Public static files
├── index.html           # HTML entry point
└── vite.config.ts       # Vite configuration
```

## Development Notes

- The login page (`Login.vue`) currently uses mock authentication with a 600ms timeout
- Router needs to be extended with authenticated routes after login
- Pinia store needs to be set up for user state and authentication token
- API service with Axios interceptors needs to be implemented
- NProgress can be integrated with router navigation guards
- No linting or testing configuration is currently set up

## TypeScript Configuration

- Uses `@vue/tsconfig` presets
- Strict type checking enabled
- Includes Vite client types for import meta env
- Targets DOM environment