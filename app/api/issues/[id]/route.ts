import { getGitlabIssue, updateGitlabIssue } from "@/lib/gitlab";
import { isValidType, isValidStatus, isValidPriority } from "@/lib/config";
import { NextResponse } from "next/server";

export async function GET(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const iid = parseInt(id, 10);

        if (isNaN(iid)) {
            return NextResponse.json(
                { success: false, error: "Invalid issue ID" },
                { status: 400 }
            );
        }

        const issue = await getGitlabIssue(iid);

        return NextResponse.json({ success: true, issue }, { status: 200 });
    } catch (error) {
        console.error("Error fetching GitLab issue:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}

export async function PUT(
    request: Request,
    { params }: { params: { id: string } }
) {
    try {
        const { id } = await params;
        const iid = parseInt(id, 10);

        if (isNaN(iid)) {
            return NextResponse.json(
                { success: false, error: "Invalid issue ID" },
                { status: 400 }
            );
        }

        const body = await request.json();
        const { title, description, type, status, priority, assignees, additionalLabels, state } = body;

        // Validate enum values against config if provided
        if (type && !isValidType(type)) {
            return NextResponse.json(
                { success: false, error: `Invalid type: ${type}` },
                { status: 400 }
            );
        }
        if (status && !isValidStatus(status)) {
            return NextResponse.json(
                { success: false, error: `Invalid status: ${status}` },
                { status: 400 }
            );
        }
        if (priority && !isValidPriority(priority)) {
            return NextResponse.json(
                { success: false, error: `Invalid priority: ${priority}` },
                { status: 400 }
            );
        }

        const issue = await updateGitlabIssue(iid, {
            title,
            description,
            type,
            status,
            priority,
            assignees,
            additionalLabels,
            state: state as "opened" | "closed" | undefined,
        });

        return NextResponse.json({ success: true, issue }, { status: 200 });
    } catch (error) {
        console.error("Error updating GitLab issue:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}
