'use client';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { getTypeOptions, getStatusOptions, getPriorityOptions } from '@/lib/config';

export default function CreateIssue() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const typeOptions = getTypeOptions();
    const statusOptions = getStatusOptions();
    const priorityOptions = getPriorityOptions();

    const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        setError(null);
        setLoading(true);

        const formData = new FormData(event.currentTarget);
        const title = formData.get("title") as string;
        const description = formData.get("description") as string;
        const type = formData.get("type") as string;
        const status = formData.get("status") as string;
        const priority = formData.get("priority") as string;
        const assigneesRaw = formData.get("assignees") as string;
        const labelsRaw = formData.get("additionalLabels") as string;

        // Validate required fields
        if (!title || !description || !type || !status || !priority) {
            setError("Please fill in all required fields (Title, Description, Type, Status, Priority).");
            setLoading(false);
            return;
        }

        try {
            const assignees = assigneesRaw
                ? assigneesRaw.split(",").map(a => a.trim()).filter(Boolean)
                : [];
            const additionalLabels = labelsRaw
                ? labelsRaw.split(",").map(l => l.trim()).filter(Boolean)
                : [];

            const response = await fetch("/api/create", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    title,
                    description,
                    type,
                    status,
                    priority,
                    assignees: assignees.length > 0 ? assignees : undefined,
                    additionalLabels: additionalLabels.length > 0 ? additionalLabels : undefined,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Failed to create issue: ${response.statusText}`);
            }

            const result = await response.json();
            console.log("Issue created successfully:", result);
            router.push("/");
        } catch (error) {
            const errorMessage = error instanceof Error ? error.message : "Unknown error";
            console.error("Error creating issue:", error);
            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Create New Issue</h1>
                <p className="text-slate-400">Fill in the details to create a new support ticket</p>
            </div>

            {/* Error Alert */}
            {error && (
                <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
                    {error}
                </div>
            )}

            {/* Form */}
            <form className="glass rounded-xl p-8 border border-slate-700 space-y-6" onSubmit={handleSubmit}>
                {/* Title */}
                <div>
                    <label htmlFor="title" className="block text-sm font-semibold text-slate-200 mb-2">
                        Title <span className="text-red-400">*</span>
                    </label>
                    <input
                        type="text"
                        id="title"
                        name="title"
                        placeholder="Brief description of the issue"
                        required
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                    />
                </div>

                {/* Description */}
                <div>
                    <label htmlFor="description" className="block text-sm font-semibold text-slate-200 mb-2">
                        Description <span className="text-red-400">*</span>
                    </label>
                    <textarea
                        id="description"
                        name="description"
                        rows={6}
                        placeholder="Provide detailed information about the issue..."
                        required
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none resize-none"
                    />
                </div>

                {/* 3-Column Grid for Type, Status, Priority */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Type */}
                    <div>
                        <label htmlFor="type" className="block text-sm font-semibold text-slate-200 mb-2">
                            Type <span className="text-red-400">*</span>
                        </label>
                        <select
                            id="type"
                            name="type"
                            required
                            defaultValue=""
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">Select type...</option>
                            {typeOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Status */}
                    <div>
                        <label htmlFor="status" className="block text-sm font-semibold text-slate-200 mb-2">
                            Status <span className="text-red-400">*</span>
                        </label>
                        <select
                            id="status"
                            name="status"
                            required
                            defaultValue=""
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">Select status...</option>
                            {statusOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Priority */}
                    <div>
                        <label htmlFor="priority" className="block text-sm font-semibold text-slate-200 mb-2">
                            Priority <span className="text-red-400">*</span>
                        </label>
                        <select
                            id="priority"
                            name="priority"
                            required
                            defaultValue=""
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">Select priority...</option>
                            {priorityOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Assignees */}
                <div>
                    <label htmlFor="assignees" className="block text-sm font-semibold text-slate-200 mb-2">
                        Assignees <span className="text-slate-400 text-xs">(optional, comma-separated usernames)</span>
                    </label>
                    <input
                        type="text"
                        id="assignees"
                        name="assignees"
                        placeholder="e.g., john.doe, jane.smith"
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                    />
                </div>

                {/* Additional Labels */}
                <div>
                    <label htmlFor="additionalLabels" className="block text-sm font-semibold text-slate-200 mb-2">
                        Additional Labels <span className="text-slate-400 text-xs">(optional, comma-separated)</span>
                    </label>
                    <input
                        type="text"
                        id="additionalLabels"
                        name="additionalLabels"
                        placeholder="e.g., backend, urgent, documentation"
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                    />
                </div>

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4 border-t border-slate-700">
                    <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-slate-900 transition-all shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Creating..." : "Create Issue"}
                    </button>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="flex-1 px-6 py-3 rounded-lg font-semibold border border-slate-600 text-slate-200 hover:border-slate-500 hover:bg-slate-800/50 transition-all"
                    >
                        Cancel
                    </button>
                </div>

                {/* Info Text */}
                <p className="text-xs text-slate-500 pt-2">
                    <span className="text-red-400">*</span> Required fields
                </p>
            </form>
        </div>
    );
}
