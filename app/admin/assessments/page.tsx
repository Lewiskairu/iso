"use client";

import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";

export default function AdminAssessmentsPage() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  async function fetchAssessments() {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/assessments");
      const data = await res.json();
      setAssessments(data.assessments || []);
    } catch (err: any) {
      setError("Failed to load assessments.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAssessments();
  }, []);

  async function handleDelete(id: string) {
    if (!confirm("Delete this assessment?")) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/assessments", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id }),
      });
      if (!res.ok) throw new Error(await res.text());
      fetchAssessments();
    } catch (err: any) {
      setError("Failed to delete assessment.");
    } finally {
      setLoading(false);
    }
  }

  async function handleDeleteAll() {
    if (
      !confirm(
        "Are you sure you want to delete ALL completed assessments? This cannot be undone."
      )
    )
      return;
    setLoading(true);
    setError("");
    setSuccess(false);
    try {
      const res = await fetch("/api/admin/assessments/delete-all", {
        method: "DELETE",
      });
      if (!res.ok) throw new Error(await res.text());
      setSuccess(true);
      fetchAssessments();
    } catch (err: any) {
      setError(err.message || "Failed to delete assessments.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Manage Assessments</h1>
          <p className="text-gray-600 dark:text-gray-400">View and manage all user assessments</p>
        </div>
      <Button
        onClick={handleDeleteAll}
        disabled={loading}
        variant="destructive"
      >
        {loading ? "Deleting..." : "Delete All Completed Assessments"}
      </Button>
      {success && (
        <p className="text-green-600 mt-2">All completed assessments deleted.</p>
      )}
        {error && (
          <div className="mb-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded">
            {error}
          </div>
        )}
        {success && (
          <div className="mb-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded">
            All completed assessments deleted successfully.
          </div>
        )}
        
        <div className="mb-4 flex justify-end">
          <Button
            onClick={handleDeleteAll}
            disabled={loading}
            variant="destructive"
          >
            {loading ? "Deleting..." : "Delete All Completed Assessments"}
          </Button>
        </div>

        {assessments.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-8 text-center">
            <p className="text-gray-500 dark:text-gray-400">No completed assessments found.</p>
          </div>
        ) : (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead className="bg-gray-50 dark:bg-gray-700">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Title</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">User</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Email</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Maturity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Completed</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-300 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white dark:bg-gray-800 divide-y divide-gray-200 dark:divide-gray-700">
                  {assessments.map((a: any) => (
                    <tr key={a.id} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                        {a.title || `Assessment ${a.id.slice(0, 8)}`}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {a.userName || "N/A"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {a.userEmail}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          (typeof a.complianceScore === "number" ? a.complianceScore : Number(a.complianceScore || 0)) >= 75
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : (typeof a.complianceScore === "number" ? a.complianceScore : Number(a.complianceScore || 0)) >= 50
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                            : "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200"
                        }`}>
                          {typeof a.complianceScore === "number" ? a.complianceScore.toFixed(1) : (a.complianceScore ? Number(a.complianceScore).toFixed(1) : "-")}%
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {a.maturityLevel ?? "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                        {a.completedAt ? new Date(a.completedAt).toLocaleDateString() : "-"}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" asChild>
                            <a href={`/assessments/${a.id}/results`} target="_blank">View</a>
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(a.id)} disabled={loading}>
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        {loading && (
          <div className="mt-4 text-center">
            <p className="text-gray-500 dark:text-gray-400">Loading...</p>
          </div>
        )}
      </div>
    </div>
  );
}
