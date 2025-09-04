# Overview

This is a comprehensive study management application built with React and Express.js, designed for Arabic-speaking students. The application helps users organize their academic studies through subjects, units, and lessons, while also providing note-taking and task management capabilities. The interface supports both light and dark themes and features modern UI components with smooth animations.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Components**: Shadcn/UI component library with Radix UI primitives for accessibility
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Animations**: Framer Motion for smooth UI transitions
- **Form Handling**: React Hook Form with Zod validation

## Backend Architecture
- **Framework**: Express.js with TypeScript
- **API Design**: RESTful API endpoints following standard HTTP methods
- **Data Storage**: In-memory storage with interface abstraction for future database integration
- **Middleware**: Custom logging middleware for API request tracking
- **Error Handling**: Centralized error handling with proper HTTP status codes

## Component Structure
- **Modular Design**: Separate components for each entity (subjects, units, lessons, notes, tasks)
- **Modal System**: Dedicated modal components for CRUD operations
- **Theme Provider**: React Context-based theme management with localStorage persistence
- **Responsive Design**: Mobile-first approach with Tailwind CSS breakpoints

## Data Flow
- **Client-Server Communication**: Fetch API with custom request wrapper
- **Caching Strategy**: TanStack Query for intelligent data caching and synchronization
- **Optimistic Updates**: Immediate UI updates with automatic rollback on errors
- **Real-time Feedback**: Toast notifications for user actions

## Type Safety
- **Shared Schema**: Common TypeScript types and Zod schemas shared between client and server
- **Database Schema**: Drizzle ORM schema definitions for PostgreSQL
- **Validation**: Input validation using Zod schemas on both client and server

## Development Environment
- **Hot Reloading**: Vite development server with HMR
- **Path Aliases**: TypeScript path mapping for clean imports
- **Build Process**: Separate build commands for client and server
- **Code Quality**: TypeScript strict mode with comprehensive type checking

# External Dependencies

## Database
- **Drizzle ORM**: Modern TypeScript ORM for PostgreSQL
- **Neon Database**: Serverless PostgreSQL database provider
- **Connection Pooling**: Built-in connection management through Neon

## UI Framework
- **Radix UI**: Unstyled, accessible UI primitives for complex components
- **Tailwind CSS**: Utility-first CSS framework for rapid styling
- **Lucide React**: Icon library for consistent iconography
- **Class Variance Authority**: Utility for creating variant-based component APIs

## State Management
- **TanStack Query**: Server state management with caching and synchronization
- **React Hook Form**: Form state management with validation
- **Zod**: Runtime type validation and schema definition

## Development Tools
- **Vite**: Fast build tool and development server
- **TypeScript**: Static type checking and enhanced developer experience
- **ESBuild**: Fast JavaScript bundler for production builds
- **PostCSS**: CSS processing with Tailwind CSS integration

## Hosting and Deployment
- **Replit Integration**: Development environment optimization for Replit platform
- **Express Static Serving**: Production static file serving
- **Environment Variables**: Configuration through environment variables