'use client';
import Link from "next/link";
import { useState, useEffect } from "react";
import { getTypeConfig, getPriorityConfig } from "@/lib/config";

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
  closed_at?: string;
};

export default function Home() {
  const [openedCount, setOpenedCount] = useState(0);
  const [closedCount, setClosedCount] = useState(0);
  const [avgDuration, setAvgDuration] = useState<number | null>(null);
  const [urgentIssues, setUrgentIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true);
      setError(null);

      try {
        // Fetch opened issues
        const openedResponse = await fetch("/api/issues?state=opened");
        if (!openedResponse.ok) {
          throw new Error("Failed to fetch opened issues");
        }
        const openedData = await openedResponse.json();
        const openedIssues = openedData.issues || [];
        setOpenedCount(openedIssues.length);

        // Fetch closed issues for metrics
        const closedResponse = await fetch("/api/issues?state=closed");
        if (!closedResponse.ok) {
          throw new Error("Failed to fetch closed issues");
        }
        const closedData = await closedResponse.json();
        const closedIssues = closedData.issues || [];
        setClosedCount(closedIssues.length);

        // Calculate average duration only for closed issues
        if (closedIssues.length > 0) {
          const durations = closedIssues
            .filter((issue: any) => issue.created_at && issue.closed_at)
            .map((issue: any) => {
              const created = new Date(issue.created_at).getTime();
              const closed = new Date(issue.closed_at).getTime();
              return (closed - created) / (1000 * 60 * 60 * 24); // Convert to days
            });

          if (durations.length > 0) {
            const avg = durations.reduce((a: number, b: number) => a + b, 0) / durations.length;
            setAvgDuration(parseFloat(avg.toFixed(1)));
          }
        }

        // Get urgent issues (high/critical priority that are opened)
        const urgent = openedIssues
          .filter((issue: Issue) => {
            const prioLabel = issue.labels?.find(l => l.startsWith("prio::"));
            const priority = prioLabel?.replace("prio::", "");
            return priority === "high" || priority === "critical";
          })
          .slice(0, 5); // Limit to 5 most urgent

        setUrgentIssues(urgent);
      } catch (err) {
        const errorMessage = err instanceof Error ? err.message : "Unknown error";
        console.error("Error fetching dashboard data:", err);
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const getIssueType = (labels: string[]) => {
    const typeLabel = labels?.find(l => l.startsWith("type::"));
    return typeLabel ? typeLabel.replace("type::", "") : null;
  };

  const getIssuePriority = (labels: string[]) => {
    const prioLabel = labels?.find(l => l.startsWith("prio::"));
    return prioLabel ? prioLabel.replace("prio::", "") : null;
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-4xl font-bold text-slate-100 mb-2">Dashboard</h1>
          <p className="text-slate-400">Welcome back! Here's your issue overview</p>
        </div>
        <Link href="/create" className="px-6 py-3 rounded-lg font-medium bg-gradient-to-r from-cyan-500 to-cyan-600 hover:from-cyan-600 hover:to-cyan-700 text-slate-900 transition-all shadow-lg hover:shadow-cyan-500/50">
          + New Issue
        </Link>
      </div>

      {/* Error State */}
      {error && (
        <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/30 text-red-300">
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Opened Issues Card */}
        <div className="glass rounded-xl p-6 border border-slate-700 hover:border-cyan-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-2">Opened Issues</p>
              <p className="text-4xl font-bold text-cyan-400">
                {loading ? "..." : openedCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-cyan-600/20 flex items-center justify-center">
              <span className="text-2xl text-cyan-400">📋</span>
            </div>
          </div>
        </div>

        {/* Closed Issues Card */}
        <div className="glass rounded-xl p-6 border border-slate-700 hover:border-violet-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-2">Closed Issues</p>
              <p className="text-4xl font-bold text-violet-400">
                {loading ? "..." : closedCount}
              </p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-violet-500/20 to-violet-600/20 flex items-center justify-center">
              <span className="text-2xl text-violet-400">✓</span>
            </div>
          </div>
        </div>

        {/* Avg Duration Card */}
        <div className="glass rounded-xl p-6 border border-slate-700 hover:border-orange-500/50 transition-colors">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-sm font-medium mb-2">Avg. Duration</p>
              {loading ? (
                <p className="text-4xl font-bold text-orange-400">...</p>
              ) : avgDuration !== null ? (
                <>
                  <p className="text-4xl font-bold text-orange-400">{avgDuration}</p>
                  <p className="text-slate-500 text-xs mt-1">days to close</p>
                </>
              ) : (
                <p className="text-sm text-slate-400">No closed issues yet</p>
              )}
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500/20 to-orange-600/20 flex items-center justify-center">
              <span className="text-2xl text-orange-400">⏱️</span>
            </div>
          </div>
        </div>
      </div>

      {/* Most Urgent Issues */}
      <div className="glass rounded-xl p-6 border border-slate-700">
        <h2 className="text-2xl font-bold text-slate-100 mb-6">🚨 Most Urgent Open Issues</h2>
        {loading ? (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
            <p className="text-slate-400 mt-2">Loading urgent issues...</p>
          </div>
        ) : urgentIssues.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No urgent issues at the moment! 🎉</p>
        ) : (
          <div className="space-y-4">
            {urgentIssues.map((issue) => {
              const issueType = getIssueType(issue.labels);
              const issuePriority = getIssuePriority(issue.labels);
              const typeConfig = issueType ? getTypeConfig(issueType as any) : null;
              const priorityConfig = issuePriority ? getPriorityConfig(issuePriority as any) : null;

              return (
                <div
                  key={issue.id}
                  className="flex items-center justify-between p-4 rounded-lg bg-slate-800/50 hover:bg-slate-800 transition-colors border border-slate-700/50 hover:border-slate-600 group"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {typeConfig && (
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full bg-gradient-to-r ${typeConfig.color} uppercase tracking-wider`}
                        >
                          {typeConfig.label}
                        </span>
                      )}
                      {priorityConfig && (
                        <span
                          className={`text-xs font-bold px-2 py-1 rounded-full border ${priorityConfig.color} border-current/30 uppercase tracking-wider`}
                        >
                          {priorityConfig.label}
                        </span>
                      )}
                    </div>
                    <h3 className="text-slate-100 font-semibold group-hover:text-cyan-400 transition-colors">
                      #{issue.iid} - {issue.title}
                    </h3>
                    {issue.created_at && (
                      <p className="text-xs text-slate-500 mt-1">
                        Created: {new Date(issue.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    )}
                  </div>
                  <div className="ml-4 flex-shrink-0">
                    <a
                      href={`/issues/${issue.iid}`}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-cyan-500/10 to-violet-500/10 text-cyan-400 hover:from-cyan-500/20 hover:to-violet-500/20 transition-colors font-medium text-sm"
                    >
                      View Details →
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
