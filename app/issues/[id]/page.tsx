'use client';
import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { getTypeOptions, getStatusOptions, getPriorityOptions, getTypeConfig, getPriorityConfig } from '@/lib/config';

type Issue = {
    id: number;
    iid: number;
    projectId: number;
    webUrl: string;
    title: string;
    description: string;
    state: string;
    labels: string[];
    assignees: string[];
    created_at?: string;
    closed_at?: string | null;
};

export default function EditIssue() {
    const router = useRouter();
    const params = useParams();
    const id = params.id as string;

    const [issue, setIssue] = useState<Issue | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const [formData, setFormData] = useState({
        title: '',
        description: '',
        type: '',
        status: '',
        priority: '',
        assignees: '',
        additionalLabels: '',
        state: 'opened' as 'opened' | 'closed',
    });

    const typeOptions = getTypeOptions();
    const statusOptions = getStatusOptions();
    const priorityOptions = getPriorityOptions();

    // Fetch issue details on mount
    useEffect(() => {
        const fetchIssue = async () => {
            setLoading(true);
            setError(null);

            try {
                const response = await fetch(`/api/issues/${id}`);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || 'Failed to fetch issue');
                }

                const result = await response.json();
                const issueData = result.issue;
                setIssue(issueData);

                // Pre-fill form with issue data
                const issueType = issueData.labels.find((l: string) => l.startsWith('type::'))?.replace('type::', '') || '';
                const issueStatus = issueData.labels.find((l: string) => l.startsWith('status::'))?.replace('status::', '') || '';
                const issuePriority = issueData.labels.find((l: string) => l.startsWith('prio::'))?.replace('prio::', '') || '';
                const customLabels = issueData.labels.filter((l: string) => !l.startsWith('type::') && !l.startsWith('status::') && !l.startsWith('prio::')).join(', ');

                setFormData({
                    title: issueData.title,
                    description: issueData.description,
                    type: issueType,
                    status: issueStatus,
                    priority: issuePriority,
                    assignees: issueData.assignees.join(', '),
                    additionalLabels: customLabels,
                    state: issueData.state,
                });
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                console.error('Error fetching issue:', err);
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchIssue();
        }
    }, [id]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setSubmitting(true);
        setError(null);

        try {
            const assignees = formData.assignees
                ? formData.assignees.split(',').map(a => a.trim()).filter(Boolean)
                : [];
            const additionalLabels = formData.additionalLabels
                ? formData.additionalLabels.split(',').map(l => l.trim()).filter(Boolean)
                : [];

            const response = await fetch(`/api/issues/${id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    title: formData.title,
                    description: formData.description,
                    type: formData.type,
                    status: formData.status,
                    priority: formData.priority,
                    assignees: assignees.length > 0 ? assignees : undefined,
                    additionalLabels: additionalLabels.length > 0 ? additionalLabels : undefined,
                    state: formData.state,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json().catch(() => ({}));
                throw new Error(errorData.error || `Failed to update issue: ${response.statusText}`);
            }

            const result = await response.json();
            console.log('Issue updated successfully:', result);
            router.push('/overview');
        } catch (err) {
            const errorMessage = err instanceof Error ? err.message : 'Unknown error';
            console.error('Error updating issue:', err);
            setError(errorMessage);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="text-center py-12">
                <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
                <p className="text-slate-400 mt-4">Loading issue...</p>
            </div>
        );
    }

    if (!issue) {
        return (
            <div className="text-center py-12">
                <p className="text-red-400">Issue not found</p>
            </div>
        );
    }

    return (
        <div className="max-w-3xl mx-auto">
            {/* Header */}
            <div className="mb-8">
                <h1 className="text-4xl font-bold text-slate-100 mb-2">Edit Issue #{issue.iid}</h1>
                <p className="text-slate-400">Update issue details</p>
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
                        value={formData.title}
                        onChange={handleInputChange}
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
                        value={formData.description}
                        onChange={handleInputChange}
                        rows={6}
                        required
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none resize-none"
                    />
                </div>

                {/* 4-Column Grid for Type, Status, Priority, State */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    {/* Type */}
                    <div>
                        <label htmlFor="type" className="block text-sm font-semibold text-slate-200 mb-2">
                            Type
                        </label>
                        <select
                            id="type"
                            name="type"
                            value={formData.type}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">--</option>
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
                            Status
                        </label>
                        <select
                            id="status"
                            name="status"
                            value={formData.status}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">--</option>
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
                            Priority
                        </label>
                        <select
                            id="priority"
                            name="priority"
                            value={formData.priority}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="">--</option>
                            {priorityOptions.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* State */}
                    <div>
                        <label htmlFor="state" className="block text-sm font-semibold text-slate-200 mb-2">
                            State
                        </label>
                        <select
                            id="state"
                            name="state"
                            value={formData.state}
                            onChange={handleInputChange}
                            className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                        >
                            <option value="opened">Open</option>
                            <option value="closed">Closed</option>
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
                        value={formData.assignees}
                        onChange={handleInputChange}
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
                        value={formData.additionalLabels}
                        onChange={handleInputChange}
                        placeholder="e.g., backend, urgent, documentation"
                        className="w-full px-4 py-2 rounded-lg bg-slate-800 border border-slate-600 text-slate-100 placeholder-slate-500 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
                    />
                </div>

                {/* Metadata */}
                {issue.created_at && (
                    <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                            <p className="text-slate-400">Created:</p>
                            <p className="text-slate-300">{new Date(issue.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                        </div>
                        {issue.closed_at && (
                            <div>
                                <p className="text-slate-400">Closed:</p>
                                <p className="text-slate-300">{new Date(issue.closed_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                            </div>
                        )}
                    </div>
                )}

                {/* Submit Buttons */}
                <div className="flex gap-3 pt-4 border-t border-slate-700">
                    <button
                        type="submit"
                        disabled={submitting}
                        className="flex-1 px-6 py-3 rounded-lg font-semibold bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-slate-900 transition-all shadow-lg hover:shadow-cyan-500/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {submitting ? 'Updating...' : 'Update Issue'}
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
