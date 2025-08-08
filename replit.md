# DNounce - Evidence-Based Accountability Platform

## Overview

DNounce is a community-driven truth platform designed to provide evidence-based accountability for public figures and organizations. The platform allows users to submit verified evidence against defendants, with a focus on AI-powered verification, community moderation, and legal notification processes. The system combines features similar to RateMyProfessors with sophisticated verification mechanisms, creating a transparent platform for accountability while protecting both accusers and defendants through proper legal procedures.

## Recent Changes (August 8, 2025)

- **Dynamic Activity Page**: Single-page user type switching system replacing separate profile pages
- **User Type Selection**: Click cards to switch between plaintiff, defendant, voter, and community views within same page
- **Visual State Indicators**: Selected cards show colored borders and backgrounds for clear feedback
- **Dynamic Headers**: Page title and description change based on selected user type with role-specific colors
- **Profile Setup System**: Fully functional profile creation with auto-generated permanent display names
- **Anonymous Identity Protection**: Display names are generated once and never change, providing consistent anonymity
- **Authentication Integration**: Complete Replit Auth integration with PostgreSQL session storage
- **Database Schema**: Full migration completed with user profiles, defendants, cases, and evidence tables
- **Navigation**: Back button functionality implemented across all pages
- **Contact Preferences**: Role-based contact system (plaintiff/defendant: text+email, voters: platform messages)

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
- **Dynamic Activity Interface**: Single-page user experience with role-based content switching (plaintiff, defendant, voter, community views)
- **Anonymous Identity Protection**: Auto-generated permanent display names (e.g., "BraveTruth42") that replace user emails in all public interactions and NEVER change once assigned
- **Case Submission**: Evidence-based case submission with comprehensive legal warnings and defendant notification
- **Legal Protection**: Mandatory legal certification requiring users to certify accuracy under penalty of perjury, with warnings about defamation, harassment, and other legal consequences
- **Comprehensive Legal Disclaimers**: Three-checkbox system with platform disclaimers, defendant legal action acknowledgment, and community protection notice
- **AI Verification**: 72-hour verification period for document authenticity and deepfake detection
- **24-Hour Plaintiff Notification**: Mandatory notification period before publication where plaintiff learns case classification
- **Default Publication**: Cases are published and remain public by default after verification and notification
- **Deletion Voting System**: 7-step process triggered when defendants request deletion AND participate in debate:
  1. Verification (72h) → 2. Plaintiff notification (24h) → 3. Publication + defendant notification → 4. Deletion request + debate → 5. Evidence submission (48h) → 6. Cooling period (24h) → 7. Community voting (72h)
- **Three-Thread Voting System**: 
  - Pinned plaintiff/defendant debate (locked during voting)
  - Voter reasoning thread (only voters create top-level posts sorted by popularity, anyone can reply)
  - General public discussion (pure popularity sorting by upvotes + replies)
- **Community Voting**: Transparent voting on deletion requests "Should this case be deleted?" with voter anonymity options but visible vote decisions
- **Badge Moderation System**: 
  - 5-Downvote Badge of Shame: Automatic 1-year "Low-Quality Voter" badge for poor explanations
  - 33% Voter Trigger + Public Execution: Permanent badge system requiring community consensus
- **Voting Explanations**: Effectively required due to badge system consequences - poor explanations lead to permanent reputation damage
- **Multi-Role Rating System**: Users receive separate ratings for four distinct roles (Plaintiff, Community Member, Voter, Defendant) based on their performance across different cases. Each user has one primary role per case, though community members can become voters when deletion voting is triggered
- **Search Functionality**: Advanced search by defendant name, location, and relationship type
- **File Upload**: Support for multiple evidence file types with validation
- **Notification System**: Automatic defendant notification via email/SMS after verification period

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