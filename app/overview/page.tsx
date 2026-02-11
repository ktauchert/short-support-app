'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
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
};

export default function Overview() {
    const [issues, setIssues] = useState<Issue[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    // Filter state
    const [stateFilter, setStateFilter] = useState<'opened' | 'closed' | 'all'>('opened');
    const [typeFilter, setTypeFilter] = useState<string[]>([]);
    const [statusFilter, setStatusFilter] = useState<string[]>([]);
    const [priorityFilter, setPriorityFilter] = useState<string[]>([]);

    const typeOptions = getTypeOptions();
    const statusOptions = getStatusOptions();
    const priorityOptions = getPriorityOptions();

    // Fetch issues when filters change
    useEffect(() => {
        const fetchIssues = async () => {
            setLoading(true);
            setError(null);

            try {
                const params = new URLSearchParams();
                params.append('state', stateFilter);

                typeFilter.forEach(type => params.append('type', type));
                statusFilter.forEach(status => params.append('status', status));
                priorityFilter.forEach(priority => params.append('priority', priority));

                const response = await fetch(`/api/issues?${params.toString()}`);

                if (!response.ok) {
                    const errorData = await response.json().catch(() => ({}));
                    throw new Error(errorData.error || `Failed to fetch issues: ${response.statusText}`);
                }

                const result = await response.json();
                setIssues(result.issues || []);
            } catch (err) {
                const errorMessage = err instanceof Error ? err.message : 'Unknown error';
                console.error('Error fetching issues:', err);
                setError(errorMessage);
            } finally {
                setLoading(false);
            }
        };

        fetchIssues();
    }, [stateFilter, typeFilter, statusFilter, priorityFilter]);

    // Toggle filter option
    const toggleFilter = (value: string, filterType: 'type' | 'status' | 'priority') => {
        if (filterType === 'type') {
            setTypeFilter(prev =>
                prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
            );
        } else if (filterType === 'status') {
            setStatusFilter(prev =>
                prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
            );
        } else if (filterType === 'priority') {
            setPriorityFilter(prev =>
                prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
            );
        }
    };

    // Extract type and priority from labels
    const getIssueType = (labels: string[]) => {
        const typeLabel = labels.find(l => l.startsWith('type::'));
        return typeLabel ? typeLabel.replace('type::', '') : null;
    };

    const getIssuePriority = (labels: string[]) => {
        const prioLabel = labels.find(l => l.startsWith('prio::'));
        return prioLabel ? prioLabel.replace('prio::', '') : null;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-4xl font-bold text-slate-100 mb-2">Issues Overview</h1>
                    <p className="text-slate-400">Browse and filter all support tickets</p>
                </div>
                <Link href="/create" className="px-6 py-3 rounded-lg font-medium bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-slate-900 transition-all shadow-lg hover:shadow-cyan-500/50">
                    + New Issue
                </Link>
            </div>

            {/* Filter Section */}
            <div className="glass rounded-xl p-6 border border-slate-700 space-y-4">
                <h2 className="text-lg font-semibold text-slate-100">Filters</h2>

                {/* State Filter */}
                <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">State</label>
                    <div className="flex gap-2">
                        {(['opened', 'closed', 'all'] as const).map((state) => (
                            <button
                                key={state}
                                onClick={() => setStateFilter(state)}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${stateFilter === state
                                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-slate-900 shadow-lg'
                                        : 'bg-slate-800 text-slate-300 border border-slate-600 hover:border-slate-500'
                                    }`}
                            >
                                {state.charAt(0).toUpperCase() + state.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Type Filter */}
                <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">Type</label>
                    <div className="flex flex-wrap gap-2">
                        {typeOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => toggleFilter(option.value, 'type')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${typeFilter.includes(option.value)
                                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-slate-900 shadow-lg'
                                        : 'bg-slate-800 text-slate-300 border border-slate-600 hover:border-slate-500'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Status Filter */}
                <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">Status</label>
                    <div className="flex flex-wrap gap-2">
                        {statusOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => toggleFilter(option.value, 'status')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${statusFilter.includes(option.value)
                                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-slate-900 shadow-lg'
                                        : 'bg-slate-800 text-slate-300 border border-slate-600 hover:border-slate-500'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Priority Filter */}
                <div>
                    <label className="block text-sm font-semibold text-slate-200 mb-3">Priority</label>
                    <div className="flex flex-wrap gap-2">
                        {priorityOptions.map((option) => (
                            <button
                                key={option.value}
                                onClick={() => toggleFilter(option.value, 'priority')}
                                className={`px-4 py-2 rounded-lg font-medium transition-all ${priorityFilter.includes(option.value)
                                        ? 'bg-gradient-to-r from-cyan-500 to-cyan-600 text-slate-900 shadow-lg'
                                        : 'bg-slate-800 text-slate-300 border border-slate-600 hover:border-slate-500'
                                    }`}
                            >
                                {option.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Clear Filters */}
                {(typeFilter.length > 0 || statusFilter.length > 0 || priorityFilter.length > 0) && (
                    <button
                        onClick={() => {
                            setTypeFilter([]);
                            setStatusFilter([]);
                            setPriorityFilter([]);
                        }}
                        className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
                    >
                        Clear all filters
                    </button>
                )}
            </div>

            {/* Loading State */}
            {loading && (
                <div className="text-center py-12">
                    <div className="inline-block">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-500"></div>
                    </div>
                    <p className="text-slate-400 mt-4">Loading issues...</p>
                </div>
            )}

            {/* Error State */}
            {error && (
                <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
                    {error}
                </div>
            )}

            {/* Issues List */}
            {!loading && !error && (
                <div className="space-y-3">
                    {issues.length === 0 ? (
                        <div className="text-center py-12 text-slate-400">
                            <p>No issues found with the selected filters</p>
                        </div>
                    ) : (
                        <>
                            <p className="text-sm text-slate-400 px-1">
                                {issues.length} issue{issues.length !== 1 ? 's' : ''} found
                            </p>
                            {issues.map((issue) => {
                                const issueType = getIssueType(issue.labels);
                                const issuePriority = getIssuePriority(issue.labels);
                                const typeConfig = issueType ? getTypeConfig(issueType as any) : null;
                                const priorityConfig = issuePriority ? getPriorityConfig(issuePriority as any) : null;

                                return (
                                    <a
                                        key={issue.id}
                                        href={`/issues/${issue.iid}`}
                                        className="block glass rounded-lg p-4 border border-slate-700 hover:border-cyan-500/50 hover:bg-slate-900/50 transition-all group"
                                    >
                                        <div className="flex items-start justify-between gap-4">
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-center gap-3 mb-2">
                                                    {/* Type Badge */}
                                                    {typeConfig && (
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r ${typeConfig.color}`}>
                                                            {typeConfig.label}
                                                        </span>
                                                    )}

                                                    {/* Priority Badge */}
                                                    {priorityConfig && (
                                                        <span className={`inline-flex px-3 py-1 rounded-full text-xs font-semibold ${priorityConfig.color}`}>
                                                            {priorityConfig.label}
                                                        </span>
                                                    )}

                                                    {/* Issue ID */}
                                                    <span className="text-xs text-slate-400">#{issue.iid}</span>
                                                </div>

                                                {/* Title */}
                                                <h3 className="text-lg font-semibold text-slate-100 group-hover:text-cyan-300 transition-colors line-clamp-2">
                                                    {issue.title}
                                                </h3>

                                                {/* Description */}
                                                <p className="text-slate-400 text-sm mt-1 line-clamp-2">
                                                    {issue.description || 'No description provided'}
                                                </p>

                                                {/* Assignees and Meta */}
                                                <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
                                                    {issue.assignees.length > 0 && (
                                                        <div>
                                                            Assigned to: <span className="text-slate-300">{issue.assignees.join(', ')}</span>
                                                        </div>
                                                    )}
                                                    <span className="hidden sm:inline">State: <span className="text-slate-300">{issue.state}</span></span>
                                                </div>
                                            </div>

                                            {/* State Badge - Right side */}
                                            <div className="flex-shrink-0">
                                                <span className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold whitespace-nowrap ${issue.state === 'opened'
                                                        ? 'bg-cyan-500/20 text-cyan-300'
                                                        : 'bg-slate-700 text-slate-300'
                                                    }`}>
                                                    {issue.state === 'opened' ? '🔓 Open' : '✓ Closed'}
                                                </span>
                                            </div>
                                        </div>
                                    </a>
                                );
                            })}
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
