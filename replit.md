# Overview

This is a modern web application built for supplier document processing and template-based invoice generation. The system provides an automated workflow for uploading supplier documents, performing OCR (Optical Character Recognition), using AI for intelligent field mapping, and generating formatted output documents. The application features a multi-step wizard interface that guides users through document upload, OCR review, AI-powered field mapping, manual editing, and final export functionality.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and caching
- **UI Components**: Radix UI primitives with custom styling for accessible, headless components
- **Styling**: Tailwind CSS with CSS variables for theming and responsive design
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework for RESTful API endpoints
- **Language**: TypeScript with ES modules for modern JavaScript features
- **Development**: TSX for TypeScript execution in development mode
- **Production**: ESBuild for fast bundling and deployment

## Data Storage Solutions
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Connection**: Neon Database serverless PostgreSQL for scalable cloud hosting
- **Schema Management**: Drizzle Kit for database migrations and schema management
- **Development Storage**: In-memory storage implementation for rapid development and testing

## Authentication and Authorization
- **Session Management**: Express sessions with PostgreSQL session store (connect-pg-simple)
- **File Handling**: Multer middleware for multipart/form-data and file uploads with 50MB size limits

## External Service Integrations
- **AI Services**: Mistral AI integration for OCR processing and intelligent field mapping
- **Document Processing**: Base64 encoding for document storage and transmission
- **File Processing**: Support for document upload, OCR text extraction, and template-based generation

## Design Patterns and Architecture Decisions

### Component Architecture
- Modular component design with clear separation of concerns
- Custom hooks for local storage and mobile detection
- Shared schema definitions between client and server using Zod for validation

### API Design
- RESTful API endpoints following conventional HTTP methods
- Consistent error handling with structured JSON responses
- Request/response logging middleware for debugging and monitoring

### Processing Workflow
- Multi-step wizard pattern for complex document processing workflows
- Step validation to ensure proper data flow between processing stages
- Real-time feedback and progress indicators for long-running operations

### Data Flow
- Unidirectional data flow with React Query for server synchronization
- Local state management for UI interactions and temporary data
- Persistent storage for user preferences and API configuration