import { getGitlabIssues } from "@/lib/gitlab";
import { isValidType, isValidStatus, isValidPriority } from "@/lib/config";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
    try {
        const { searchParams } = new URL(request.url);

        // Parse filters from query parameters
        const state = (searchParams.get("state") as "opened" | "closed" | "all") || "opened";
        const rawLabels = searchParams.getAll("label");

        // Build labels array from filter parameters
        const labels: string[] = [];

        // Add type labels
        const types = searchParams.getAll("type");
        types.forEach((type) => {
            if (isValidType(type)) {
                labels.push(`type::${type}`);
            }
        });

        // Add status labels
        const statuses = searchParams.getAll("status");
        statuses.forEach((status) => {
            if (isValidStatus(status)) {
                labels.push(`status::${status}`);
            }
        });

        // Add priority labels
        const priorities = searchParams.getAll("priority");
        priorities.forEach((priority) => {
            if (isValidPriority(priority)) {
                labels.push(`prio::${priority}`);
            }
        });

        // Add any additional custom labels
        const customLabels = searchParams.getAll("customLabel");
        if (customLabels.length > 0) {
            labels.push(...customLabels);
        }

        // Fetch issues from GitLab
        const issues = await getGitlabIssues({
            state,
            labels: labels.length > 0 ? labels : undefined,
        });

        return NextResponse.json({ success: true, issues }, { status: 200 });
    } catch (error) {
        console.error("Error fetching GitLab issues:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
