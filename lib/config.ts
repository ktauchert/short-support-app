/**
 * Issue Configuration
 * Defines all valid issue types, statuses, and priorities with styling.
 * Type-safe: adding new entries requires explicit typing.
 */

// ============ Type Definitions ============

export type IssueType = "bug" | "feature" | "support" | "hotfix";
export type IssueStatus = "ready" | "in-progress" | "qa" | "resolved";
export type IssuePriority = "low" | "middle" | "high" | "critical";

interface ConfigEntry {
    label: string;
    color: string;
}

interface ConfigEntryBasic {
    label: string;
}

// ============ Configuration ============

export const issueConfig = {
    types: {
        bug: { label: "Bug", color: "from-red-500/20 to-red-600/20 text-red-300" },
        feature: { label: "Feature", color: "from-blue-500/20 to-blue-600/20 text-blue-300" },
        support: { label: "Support", color: "from-cyan-500/20 to-cyan-600/20 text-cyan-300" },
        hotfix: { label: "Hotfix", color: "from-orange-500/20 to-orange-600/20 text-orange-300" },
    } satisfies Record<IssueType, ConfigEntry>,

    statuses: {
        ready: { label: "Ready" },
        "in-progress": { label: "In Progress" },
        qa: { label: "QA" },
        resolved: { label: "Resolved" },
    } satisfies Record<IssueStatus, ConfigEntryBasic>,

    priorities: {
        low: { label: "Low", color: "text-cyan-400" },
        middle: { label: "Middle", color: "text-yellow-400" },
        high: { label: "High", color: "text-orange-400" },
        critical: { label: "Critical", color: "text-red-400" },
    } satisfies Record<IssuePriority, ConfigEntry>,
} as const;

// ============ Validation Helpers ============

/**
 * Validates if a value is a valid issue type
 */
export function isValidType(value: unknown): value is IssueType {
    return typeof value === "string" && value in issueConfig.types;
}

/**
 * Validates if a value is a valid issue status
 */
export function isValidStatus(value: unknown): value is IssueStatus {
    return typeof value === "string" && value in issueConfig.statuses;
}

/**
 * Validates if a value is a valid issue priority
 */
export function isValidPriority(value: unknown): value is IssuePriority {
    return typeof value === "string" && value in issueConfig.priorities;
}

// ============ Getter Functions ============

export function getTypeConfig(type: IssueType) {
    return issueConfig.types[type];
}

export function getStatusConfig(status: IssueStatus) {
    return issueConfig.statuses[status];
}

export function getPriorityConfig(priority: IssuePriority) {
    return issueConfig.priorities[priority];
}

/**
 * Get all valid types as array for dropdowns
 */
export function getTypeOptions() {
    return Object.entries(issueConfig.types).map(([key, { label }]) => ({
        value: key as IssueType,
        label,
    }));
}

/**
 * Get all valid statuses as array for dropdowns
 */
export function getStatusOptions() {
    return Object.entries(issueConfig.statuses).map(([key, { label }]) => ({
        value: key as IssueStatus,
        label,
    }));
}

/**
 * Get all valid priorities as array for dropdowns
 */
export function getPriorityOptions() {
    return Object.entries(issueConfig.priorities).map(([key, { label }]) => ({
        value: key as IssuePriority,
        label,
    }));
}
