# Short Support App

A comprehensive issue tracking dashboard for managing bugs, features, support requests, and hotfixes integrated with GitLab API.

## Overview

**Short Support App** is a modern web-based issue tracking system built to streamline project management and issue resolution workflows. It provides a centralized dashboard for monitoring, creating, and updating issues with support for granular categorization, priority levels, and workflow statuses.

### Key Features

- 📊 **Dashboard** - Quick overview of urgent issues and project statistics
- 📋 **Issue Management** - Create, view, edit, and filter issues
- 🏷️ **Smart Categorization** - Organize issues by type (bug, feature, support, hotfix), status, and priority
- 🔍 **Advanced Filtering** - Filter issues by state, type, status, and priority
- 👥 **GitLab Integration** - Direct integration with GitLab API for seamless issue sync
- 🎨 **Modern UI** - Clean, responsive dark-themed interface with gradient design
- ⚡ **Real-time Updates** - Instant issue creation and updates

## Tech Stack

### Frontend
- **React 19** - UI library with hooks and modern features
- **TypeScript 5** - Type-safe JavaScript
- **Next.js 16** - React framework with App Router
- **Tailwind CSS 4** - Utility-first CSS framework
- **Vercel Deployment** - Optimized hosting

### Backend
- **Next.js API Routes** - Serverless backend functions
- **Node.js** - Runtime environment
- **GitLab API v4** - External issue management integration

### DevTools
- **ESLint 9** - Code linting
- **PostCSS 4** - CSS processing
- **npm** - Package management

## Prerequisites

Before you begin, ensure you have the following installed:

- **Node.js** (v18 or higher)
- **npm** (v9 or higher)
- **Git** (optional, for version control)
- **GitLab Account** - With API access token and a target project

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd short-support-app
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env.local` file in the root directory with the following variables:

```env
# GitLab Configuration
GITLAB_URL=https://gitlab.com
GITLAB_PROJECT_ID=<your-numeric-project-id>
GITLAB_TOKEN=<your-gitlab-personal-access-token>
```

#### Getting Your GitLab Credentials:

1. **GitLab URL**: Your GitLab instance URL (e.g., `https://gitlab.com` for cloud, or your self-hosted instance)
2. **Project ID**: Navigate to your GitLab project → Settings → General → Project ID (numeric value)
3. **Personal Access Token**: 
   - Go to Settings → Access Tokens
   - Create a new token with `api` and `read_api` scopes
   - Copy the token and add it to `.env.local`

### 4. Verify Installation

```bash
npm run build
```

This validates TypeScript and ensures all dependencies are properly installed.

## Getting Started

### Development Server

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The application will auto-reload as you make changes.

### Production Build

```bash
npm run build
npm start
```

### Linting

Check code quality:

```bash
npm run lint
```

## Project Structure

```
short-support-app/
├── app/                          # Next.js App Router
│   ├── page.tsx                 # Dashboard (home)
│   ├── layout.tsx               # Root layout
│   ├── globals.css              # Global styles
│   ├── create/
│   │   └── page.tsx             # Create issue form
│   ├── overview/
│   │   └── page.tsx             # Issue list with filters
│   ├── issues/
│   │   └── [id]/
│   │       └── page.tsx         # Issue detail & edit
│   └── api/
│       ├── create/
│       │   └── route.ts         # POST endpoint for creating issues
│       └── issues/
│           ├── route.ts         # GET endpoint for fetching issues
│           └── [id]/
│               └── route.ts     # GET/PUT for issue details & updates
├── lib/
│   ├── config.ts                # Configuration (types, statuses, priorities)
│   ├── env.ts                   # Environment validation
│   └── gitlab.ts                # GitLab API wrapper
├── public/                       # Static assets
├── tsconfig.json                # TypeScript configuration
├── next.config.ts               # Next.js configuration
├── tailwind.config.js           # Tailwind CSS configuration
└── README.md                     # This file
```

## Usage

### Dashboard

Navigate to the home page to see:
- **Urgent Issues** - Critical and high-priority items
- **Project Statistics** - Issue counts by type and status

### Create an Issue

1. Go to **Create** page
2. Fill in the form:
   - **Title** - Issue name
   - **Description** - Detailed explanation
   - **Type** - bug, feature, support, or hotfix
   - **Status** - ready, in-progress, qa, or resolved
   - **Priority** - low, middle, high, or critical
   - **State** - opened or closed
3. Click **Create Issue** to submit

### View & Filter Issues

1. Go to **Overview** page
2. Use filter dropdowns to refine by:
   - **State** - All, Opened, Closed
   - **Type** - Bug, Feature, Support, Hotfix
   - **Status** - Ready, In Progress, QA, Resolved
   - **Priority** - Low, Middle, High, Critical
3. Click any issue to view or edit details

### Edit an Issue

1. Click on an issue in the overview list
2. Update any fields (title, description, type, status, priority, state)
3. Click **Update Issue** to save changes

## API Endpoints

### Create Issue
- **POST** `/api/create`
- Body: Issue data (title, description, type, status, priority, state)
- Response: `{ success: true, issue: {...} }` (201) or `{ success: false, error: "..." }` (500)

### Get Issues
- **GET** `/api/issues?state=opened&type=bug&status=ready&priority=critical`
- Query Parameters (all optional): `state`, `type`, `status`, `priority`
- Response: Array of issues matching filters

### Get Issue Details
- **GET** `/api/issues/[id]`
- Response: Single issue object

### Update Issue
- **PUT** `/api/issues/[id]`
- Body: Updated issue data
- Response: `{ success: true, issue: {...} }` (200) or `{ success: false, error: "..." }` (500)

## Issue Label System

Issues are categorized using GitLab labels with the following prefixes:

| Category | Labels |
|----------|--------|
| Type | `type::bug`, `type::feature`, `type::support`, `type::hotfix` |
| Status | `status::ready`, `status::in-progress`, `status::qa`, `status::resolved` |
| Priority | `prio::low`, `prio::middle`, `prio::high`, `prio::critical` |

These labels are automatically applied when creating or updating issues.

## Configuration

### Adding New Issue Types/Statuses/Priorities

1. Edit [lib/config.ts](lib/config.ts)
2. Update the `issueConfig` object and corresponding TypeScript types
3. Run `npm run build` to verify type safety
4. Changes automatically propagate across the application

### Environment Requirements

The application will not run without proper environment variables. If missing, you'll see clear error messages indicating which configuration is needed.

## Styling & Theme

The application uses a modern dark theme with:
- **Primary Accent**: Cyan (`from-cyan-500 to-cyan-600`)
- **Alert Colors**:
  - Red for critical priority
  - Orange for high priority
  - Yellow for middle priority
  - Cyan for low priority
- **Gradient Backgrounds**: Subtle color overlays for visual hierarchy

## Development Tips

- Use the `@/` path alias for imports (e.g., `import { getIssues } from "@/lib/gitlab"`)
- TypeScript configuration enforces strict type checking
- Run `npm run build` before committing to catch errors
- Check ESLint with `npm run lint` for code quality

## Troubleshooting

### "Failed to connect to GitLab"
- Verify `GITLAB_URL`, `GITLAB_PROJECT_ID`, and `GITLAB_TOKEN` are correct
- Check that the token has appropriate permissions
- Ensure the project ID is numeric (not the slug)

### "Issues not loading"
- Check that GitLab credentials are valid
- Verify the project has issues with proper labels
- Open browser DevTools to see API error messages

### Build errors
- Run `npm install` to ensure all dependencies are installed
- Delete `.next` folder and rebuild: `rm -rf .next && npm run build`
- Check that TypeScript version is compatible (v5+)

## Future Enhancements

Potential features for future releases:
- Advanced reporting and analytics
- Issue templates
- Custom workflows
- Team collaboration features
- Notification system
- Integration with other project management tools

## Contributing

Contributions are welcome! Please ensure:
- Code passes TypeScript compilation (`npm run build`)
- Code passes linting (`npm run lint`)
- Changes follow the existing code style

## License

This project is part of the short-support system and is maintained by the development team.
