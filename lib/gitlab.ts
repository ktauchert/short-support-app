type GetIssuesParams = {
    state?: "opened" | "closed" | "all";
    labels?: string[];
    milestone?: string;
};

type CreateIssueParams = {
    title: string;
    description: string;
    type?: "bug" | "feature" | "support" | "hotfix";
    status?: "ready" | "in-progress" | "qa" | "resolved";
    priority?: "low" | "middle" | "high" | "critical";
    additionalLabels?: string[];
    assignees?: string[];
};

type UpdateIssueParams = {
    title?: string;
    description?: string;
    type?: "bug" | "feature" | "support" | "hotfix";
    status?: "ready" | "in-progress" | "qa" | "resolved";
    priority?: "low" | "middle" | "high" | "critical";
    additionalLabels?: string[];
    assignees?: string[];
    state?: "opened" | "closed";
};

type GitLabIssue = {
    id: number;
    iid: number;
    project_id: number;
    web_url: string;
    title: string;
    description: string;
    state: string;
    labels: string[];
    assignees: { username: string }[];
    created_at: string;
    closed_at: string | null;
};

function getGitLabConfig() {
    const projectId = process.env.GITLAB_PROJECT_ID;
    const token = process.env.GITLAB_TOKEN;
    const gitlabUrl = process.env.GITLAB_URL;

    if (!projectId || !token || !gitlabUrl) {
        const missing = [];
        if (!projectId) missing.push('GITLAB_PROJECT_ID');
        if (!token) missing.push('GITLAB_TOKEN');
        if (!gitlabUrl) missing.push('GITLAB_URL');

        throw new Error(
            `Missing GitLab configuration: ${missing.join(', ')}\n\n` +
            `Create a .env.local file in the project root with:\n` +
            `GITLAB_URL=https://gitlab.com\n` +
            `GITLAB_PROJECT_ID=12345\n` +
            `GITLAB_TOKEN=glpat_...\n\n` +
            `See .env.example for details.`
        );
    }

    if (!gitlabUrl.startsWith('http://') && !gitlabUrl.startsWith('https://')) {
        throw new Error(
            `GITLAB_URL must start with http:// or https://\n` +
            `Got: "${gitlabUrl}"\n` +
            `Example: "https://gitlab.com" or "http://localhost:8081"`
        );
    }

    if (gitlabUrl.endsWith('/')) {
        throw new Error(
            `GITLAB_URL should not have a trailing slash\n` +
            `Got: "${gitlabUrl}"\n` +
            `Should be: "${gitlabUrl.slice(0, -1)}"`
        );
    }

    return { projectId, token, gitlabUrl };
}

export async function getGitlabIssues(filters?: GetIssuesParams) {
    const { projectId, token, gitlabUrl } = getGitLabConfig();

    // Build query parameters
    const params = new URLSearchParams();

    if (filters?.state) {
        params.append("state", filters.state);
    }

    if (filters?.labels && filters.labels.length > 0) {
        // Labels are combined with OR logic by default in GitLab API
        params.append("labels", filters.labels.join(","));
    }

    if (filters?.milestone) {
        params.append("milestone", filters.milestone);
    }

    const response = await fetch(
        `${gitlabUrl}/api/v4/projects/${projectId}/issues?${params.toString()}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to fetch issues: ${response.status} ${response.statusText} - ${text}`);
    }

    const issues: GitLabIssue[] = await response.json();

    return issues.map(issue => ({
        id: issue.id,
        iid: issue.iid,
        projectId: issue.project_id,
        webUrl: issue.web_url,
        title: issue.title,
        description: issue.description,
        state: issue.state,
        labels: issue.labels,
        assignees: issue.assignees.map(assignee => assignee.username),
        created_at: issue.created_at,
        closed_at: issue.closed_at,
    }));
}

export async function createGitlabIssue(
    params: CreateIssueParams
) {
    const { projectId, token, gitlabUrl } = getGitLabConfig();

    // Build labels from categories and additional labels
    const labels: string[] = [];

    if (params.type) {
        labels.push(`type::${params.type}`);
    }

    if (params.status) {
        labels.push(`status::${params.status}`);
    }

    if (params.priority) {
        labels.push(`prio::${params.priority}`);
    }

    if (params.additionalLabels && params.additionalLabels.length > 0) {
        labels.push(...params.additionalLabels);
    }

    const response = await fetch(`${gitlabUrl}/api/v4/projects/${projectId}/issues`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`,
        },
        body: JSON.stringify({
            title: params.title,
            description: params.description,
            labels: labels.length > 0 ? labels.join(",") : undefined,
            assignees: params.assignees ? params.assignees.map(username => ({ username })) : undefined,
        }),
    });

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to create issue: ${response.status} ${response.statusText} - ${text}`);
    }

    const issue: GitLabIssue = await response.json();

    return {
        id: issue.id,
        iid: issue.iid,
        projectId: issue.project_id,
        webUrl: issue.web_url,
        title: issue.title,
        description: issue.description,
        state: issue.state,
        labels: issue.labels,
        assignees: issue.assignees.map(assignee => assignee.username),
        created_at: issue.created_at,
        closed_at: issue.closed_at,
    };
}

export async function getGitlabIssue(iid: number) {
    const { projectId, token, gitlabUrl } = getGitLabConfig();

    const response = await fetch(
        `${gitlabUrl}/api/v4/projects/${projectId}/issues/${iid}`,
        {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
        }
    );

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to fetch issue: ${response.status} ${response.statusText} - ${text}`);
    }

    const issue: GitLabIssue = await response.json();

    return {
        id: issue.id,
        iid: issue.iid,
        projectId: issue.project_id,
        webUrl: issue.web_url,
        title: issue.title,
        description: issue.description,
        state: issue.state,
        labels: issue.labels,
        assignees: issue.assignees.map(assignee => assignee.username),
        created_at: issue.created_at,
        closed_at: issue.closed_at,
    };
}

export async function updateGitlabIssue(
    iid: number,
    params: UpdateIssueParams
) {
    const { projectId, token, gitlabUrl } = getGitLabConfig();

    // Build labels from categories and additional labels
    const labels: string[] = [];

    if (params.type) {
        labels.push(`type::${params.type}`);
    }

    if (params.status) {
        labels.push(`status::${params.status}`);
    }

    if (params.priority) {
        labels.push(`prio::${params.priority}`);
    }

    if (params.additionalLabels && params.additionalLabels.length > 0) {
        labels.push(...params.additionalLabels);
    }

    const body: any = {};

    if (params.title) body.title = params.title;
    if (params.description) body.description = params.description;
    if (labels.length > 0) body.labels = labels.join(",");
    if (params.assignees) body.assignees = params.assignees;
    if (params.state) body.state_event = params.state === "closed" ? "close" : "reopen";

    const response = await fetch(
        `${gitlabUrl}/api/v4/projects/${projectId}/issues/${iid}`,
        {
            method: "PUT",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`,
            },
            body: JSON.stringify(body),
        }
    );

    if (!response.ok) {
        const text = await response.text();
        throw new Error(`Failed to update issue: ${response.status} ${response.statusText} - ${text}`);
    }

    const issue: GitLabIssue = await response.json();

    return {
        id: issue.id,
        iid: issue.iid,
        projectId: issue.project_id,
        webUrl: issue.web_url,
        title: issue.title,
        description: issue.description,
        state: issue.state,
        labels: issue.labels,
        assignees: issue.assignees.map(assignee => assignee.username),
        created_at: issue.created_at,
        closed_at: issue.closed_at,
    };
}