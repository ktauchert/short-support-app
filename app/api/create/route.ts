import { createGitlabIssue } from "@/lib/gitlab";
import { isValidType, isValidStatus, isValidPriority } from "@/lib/config";
import { NextResponse } from "next/server";

export async function POST(request: Request) {
    const body = await request.json();
    const { title, description, type, status, priority, assignees, additionalLabels } = body;

    // Validate required fields
    if (!title || !description || !type || !status || !priority) {
        return NextResponse.json(
            { success: false, error: "Missing required fields: title, description, type, status, priority" },
            { status: 400 }
        );
    }

    // Validate enum values against config
    if (!isValidType(type)) {
        return NextResponse.json(
            { success: false, error: `Invalid type: ${type}` },
            { status: 400 }
        );
    }
    if (!isValidStatus(status)) {
        return NextResponse.json(
            { success: false, error: `Invalid status: ${status}` },
            { status: 400 }
        );
    }
    if (!isValidPriority(priority)) {
        return NextResponse.json(
            { success: false, error: `Invalid priority: ${priority}` },
            { status: 400 }
        );
    }

    try {
        const issue = await createGitlabIssue({
            title,
            description,
            type,
            status,
            priority,
            assignees,
            additionalLabels,
        });

        return NextResponse.json({ success: true, issue }, { status: 201 });
    } catch (error) {
        console.error("Error creating GitLab issue:", error);
        return NextResponse.json(
            { success: false, error: error instanceof Error ? error.message : "Unknown error" },
            { status: 500 }
        );
    }
}