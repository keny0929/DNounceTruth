# DNounce - Evidence-Based Accountability Platform

## Overview

DNounce is a community-driven truth platform designed to provide evidence-based accountability for public figures and organizations. The platform allows users to submit verified evidence against defendants, with a focus on AI-powered verification, community moderation, and legal notification processes. The system combines features similar to RateMyProfessors with sophisticated verification mechanisms, creating a transparent platform for accountability while protecting both accusers and defendants through proper legal procedures.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with Tailwind CSS for styling
- **State Management**: TanStack Query for server state management
- **Routing**: Wouter for client-side routing
- **Form Handling**: React Hook Form with Zod validation
- **Component Structure**: Modular component architecture with reusable UI components in the `components/ui` directory

### Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database ORM**: Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth integration with OpenID Connect
- **Session Management**: Express sessions with PostgreSQL storage
- **API Design**: RESTful API endpoints with proper error handling
- **File Structure**: Separation between client, server, and shared code

### Database Design
- **Database**: PostgreSQL with Drizzle ORM
- **Key Tables**:
  - `users`: User authentication and profile data
  - `defendants`: Individuals or organizations being accused
  - `cases`: Evidence submissions and case details
  - `evidence`: File attachments and supporting materials
  - `comments`: Community discussion threads
  - `sessions`: User session storage for authentication
- **Data Relationships**: Proper foreign key relationships between users, defendants, cases, and evidence

### Authentication & Authorization
- **Provider**: Replit Auth with OpenID Connect
- **Session Storage**: PostgreSQL-backed sessions
- **Access Control**: Route-level protection for authenticated features
- **User Roles**: Support for different user types (verified investigators, community members, defendants)

### Core Features
- **Case Submission**: Evidence-based case submission with comprehensive legal warnings and defendant notification
- **Legal Protection**: Mandatory legal certification requiring users to certify accuracy under penalty of perjury, with warnings about defamation, harassment, and other legal consequences
- **AI Verification**: Planned integration for document verification and deepfake detection
- **Three-Thread Voting System**: 
  - Pinned plaintiff/defendant debate (locked during voting)
  - Voter reasoning thread (only voters create top-level posts sorted by popularity, anyone can reply)
  - General public discussion (pure popularity sorting by upvotes + replies)
- **Community Voting**: Non-anonymous community voting on "Should this case remain public?" with public reasoning and accountability, designed to protect both accusers and defendants through transparent community moderation
- **Voting Explanation**: Comprehensive explanation of voting decisions, voter responsibilities, and defendant protections prominently displayed on landing page and case pages
- **Search Functionality**: Advanced search by defendant name, location, and relationship type
- **File Upload**: Support for multiple evidence file types with validation
- **Notification System**: Automatic defendant notification via email/SMS

## External Dependencies

### Database & Storage
- **@neondatabase/serverless**: Serverless PostgreSQL database connection
- **drizzle-orm**: Type-safe database ORM
- **drizzle-kit**: Database migration and schema management
- **connect-pg-simple**: PostgreSQL session store for Express

### Authentication & Security
- **openid-client**: OpenID Connect authentication
- **passport**: Authentication middleware
- **express-session**: Session management

### Frontend Libraries
- **@tanstack/react-query**: Server state management and caching
- **@hookform/resolvers**: Form validation integration
- **wouter**: Lightweight React router
- **@radix-ui/***: Comprehensive UI component library
- **tailwindcss**: Utility-first CSS framework
- **zod**: TypeScript-first schema validation

### Development Tools
- **vite**: Fast build tool and development server
- **typescript**: Type safety across the application
- **tsx**: TypeScript execution for development
- **esbuild**: JavaScript bundler for production builds

### Planned Integrations
- **AI Verification Services**: RealityScan API for deepfake detection, AmberDecrypt for document tampering
- **Communication Services**: Email and SMS services for defendant notifications
- **File Storage**: Cloud storage for evidence files and attachments