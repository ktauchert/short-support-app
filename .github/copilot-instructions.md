# Short Support App - AI Agent Instructions

## Project Overview
**short-support-app** is a Next.js 16 issue tracking dashboard that integrates with GitLab API to manage bugs, features, support requests, and hotfixes.

### Tech Stack
- **Frontend**: React 19, TypeScript 5, Tailwind CSS 4
- **Backend**: Next.js 16 (App Router), TSconfig with alias `@/*`
- **External**: GitLab API (v4) for issue management
- **Styling**: Gradient-based dark theme with cyan/slate/orange color scheme

---

## Architecture & Data Flow

### Core Components
- **[app/page.tsx](app/page.tsx)** - Dashboard: Mock statistics display + urgent issues list (to be replaced with API data)
- **[app/overview/page.tsx](app/overview/page.tsx)** - Issues overview with list view and dynamic filtering
- **[app/issues/[id]/page.tsx](app/issues/[id]/page.tsx)** - Issue detail & edit page with pre-filled form
- **[app/create/page.tsx](app/create/page.tsx)** - Create Issue form with type/status/priority dropdowns
- **[app/api/create/route.ts](app/api/create/route.ts)** - POST endpoint for creating issues
- **[app/api/issues/route.ts](app/api/issues/route.ts)** - GET endpoint for fetching and filtering issues
- **[app/api/issues/[id]/route.ts](app/api/issues/[id]/route.ts)** - GET/PUT endpoint for issue details and updates
- **[lib/gitlab.ts](lib/gitlab.ts)** - GitLab API wrapper (service layer)

### Data Model: Issues
GitLab issues are categorized using **label prefixes**:
- `type::{bug|feature|support|hotfix}` - Issue category
- `status::{ready|in-progress|qa|resolved}` - Workflow status
- `prio::{low|middle|high|critical}` - Priority level

Query/create parameters map to these labels via `GitLabIssue` and `CreateIssueParams` types.

---

## Critical Configuration

### Environment Variables (Required)
```
GITLAB_URL         # GitLab instance URL
GITLAB_PROJECT_ID  # Numeric project ID
GITLAB_TOKEN       # Bearer token for API auth
```

**Note**: API calls will throw with clear error messages if these are missing.

### Import Pattern & Config
All files use `@/` alias path resolution (configured in tsconfig.json). Example:
```tsx
import { createGitlabIssue } from "@/lib/gitlab";
import { isValidType, getPriorityColor } from "@/lib/config";
```

**Configuration Management**: All valid issue types, statuses, and priorities are defined in [lib/config.ts](lib/config.ts) with TypeScript type safety using `satisfies` keyword. This ensures:
- Adding new entries requires updating both the config AND type definitions
- Compiler catches invalid values at build time
- All components automatically stay in sync when config changes

---

## Key Patterns & Conventions

### Frontend
- **Client Components**: Pages with interactive state use `'use client'` directive (app/page.tsx, app/create/page.tsx)
- **Color Mapping**: Functions `getPriorityColor()` and `getTypeColor()` return Tailwind classes—maintain consistency when adding new types
- **Form Handling**: Forms parse FormData server-side, POST to `/api/create` endpoint, redirect to "/" on success

### Backend
- **Error Handling**: API errors return `NextResponse.json({ success: false, error: "message" }, { status: 500 })`
- **Response Format**: Success returns `{ success: true, issue: {...} }` with HTTP 201
- **GitLab API Calls**: All methods in `lib/gitlab.ts` use Bearer token auth; construct query params via `URLSearchParams`

---

## Development Workflow

```bash
npm run dev      # Start dev server on http://localhost:3000
npm run build    # Validate and compile TypeScript
npm run lint     # Run ESLint (check only, no fix)
npm start        # Run production build
```

Use `npm run build` to catch TypeScript errors before committing.

---

## Common Tasks

### Adding a New Issue Attribute (Type/Status/Priority)
1. Edit [lib/config.ts](lib/config.ts) - Add entry to `issueConfig.types|statuses|priorities` AND update the corresponding TypeScript type (e.g., `type IssueType = "bug" | "feature" | ...`)
   - The `satisfies Record<...>` keyword enforces type coverage
   - TypeScript compiler will error if config and type don't match
2. Run `npm run build` to verify integrity
3. Use helper functions: `isValidType()`, `getTypeOptions()`, `getTypeConfig()` in components/API

### Using Config in Components
```tsx
import { getTypeOptions, getPriorityConfig } from "@/lib/config";

// For dropdowns
const typeOptions = getTypeOptions();

// For styling
const { color, label } = getPriorityConfig("critical");
```

### Using Config in API Routes
```typescript
import { isValidType, isValidStatus } from "@/lib/config";

if (!isValidType(params.type)) {
  throw new Error("Invalid issue type");
}
```

### Adding a New Issue Attribute (Custom Field)
1. Update `CreateIssueParams` type in [lib/gitlab.ts](lib/gitlab.ts)
2. Add label prefix logic in `createGitlabIssue()` function
3. Add form field in [app/create/page.tsx](app/create/page.tsx)
4. Update API route [app/api/create/route.ts](app/api/create/route.ts) to extract and pass the field

### Fetching Issue Data
- Use `getGitlabIssues(filters?)` in [lib/gitlab.ts](lib/gitlab.ts)
- Filters: `state` (opened|closed|all), `labels` (combined with OR), `milestone`
- **API Endpoint**: Call `/api/issues?state=opened&type=bug&status=ready` from client
- **Overview Page**: [app/overview/page.tsx](app/overview/page.tsx) provides dynamic filtering UI
  - Query parameters: `?state=<state>&type=<type>&status=<status>&priority=<priority>`
  - Filters update list in real-time via `useEffect` dependency on filter state
- **Detail/Edit Page**: Navigate to `/issues/[iid]` to view and edit issue (uses `getGitlabIssue()`)
- **Currently**: Dashboard renders mock data—replace with API call to `getGitlabIssues()`

### Editing Issues
- **Page**: [app/issues/[id]/page.tsx](app/issues/[id]/page.tsx) uses dynamic route with `useParams()`
- **API**: [app/api/issues/[id]/route.ts](app/api/issues/[id]/route.ts) handles GET and PUT requests
- **Service**: `getGitlabIssue(iid)` fetches single issue, `updateGitlabIssue(iid, params)` updates it
- Form pre-fills from fetched data, supports all issue attributes (type, status, priority, state, assignees, labels)
- Redirects to overview on successful update

### Styling Updates
- Primary theme: dark background with cyan accents (`from-cyan-500 to-cyan-600`)
- Alert colors: red (critical), orange (high), yellow (middle), cyan (low)
- Use gradient backgrounds (`from-*/20 to-*/20`) for badges
