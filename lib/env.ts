/**
 * Environment variable validation and helper utilities
 */

export function validateGitLabEnv() {
    const missingVars: string[] = [];

    if (!process.env.GITLAB_URL) {
        missingVars.push('GITLAB_URL');
    }
    if (!process.env.GITLAB_PROJECT_ID) {
        missingVars.push('GITLAB_PROJECT_ID');
    }
    if (!process.env.GITLAB_TOKEN) {
        missingVars.push('GITLAB_TOKEN');
    }

    if (missingVars.length > 0) {
        const message = `Missing GitLab environment variables: ${missingVars.join(', ')}\n\nCreate a .env.local file with:\n${missingVars.map(v => `${v}=...`).join('\n')}\n\nSee .env.example for details.`;
        throw new Error(message);
    }

    // Validate URL format
    const url = process.env.GITLAB_URL!;
    if (!url.startsWith('http://') && !url.startsWith('https://')) {
        throw new Error(`GITLAB_URL must start with http:// or https://\nGot: ${url}\nExample: https://gitlab.com`);
    }

    if (url.endsWith('/')) {
        throw new Error(`GITLAB_URL should not have trailing slash\nGot: ${url}\nShould be: ${url.slice(0, -1)}`);
    }

    if (url.includes('/api/v4')) {
        throw new Error(`GITLAB_URL should not include /api/v4\nGot: ${url}\nShould be: ${url.replace('/api/v4', '')}`);
    }

    // Validate project ID is numeric
    const projectId = process.env.GITLAB_PROJECT_ID!;
    if (!/^\d+$/.test(projectId)) {
        throw new Error(`GITLAB_PROJECT_ID must be numeric\nGot: ${projectId}\nExample: 12345\n\nFind your project ID in GitLab: Settings > General > Project ID`);
    }

    // Validate token format
    const token = process.env.GITLAB_TOKEN!;
    if (!token.startsWith('glpat_')) {
        console.warn('⚠️  GITLAB_TOKEN should start with "glpat_" (personal access token)\nMake sure you\'re using a personal access token, not an OAuth token');
    }

    return {
        gitlabUrl: url,
        projectId: projectId,
        token: token,
    };
}
