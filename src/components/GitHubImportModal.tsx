"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, Github, Loader2, Star, X } from "lucide-react";
import {
  fetchPublicGitHubRepos,
  repoToProjectItem,
  type GitHubRepoSummary,
} from "@/lib/github";
import type { ProjectItem } from "@/lib/resume";

interface GitHubImportModalProps {
  open: boolean;
  onClose: () => void;
  onImport: (projects: ProjectItem[]) => void;
}

export function GitHubImportModal({
  open,
  onClose,
  onImport,
}: GitHubImportModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [username, setUsername] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  // Sync React open prop with native modal <dialog>.showModal() / .close()
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  // Progressive enhancement fallback for light dismiss where closedby="any" is unsupported (e.g. Safari)
  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;

    const isOutside = (e: PointerEvent) => {
      const r = dialog.getBoundingClientRect();
      return (
        e.clientX < r.left ||
        e.clientX > r.right ||
        e.clientY < r.top ||
        e.clientY > r.bottom
      );
    };

    let pressedOutside = false;
    const onPointerDown = (e: PointerEvent) => {
      pressedOutside = isOutside(e);
    };
    const onPointerUp = (e: PointerEvent) => {
      if (pressedOutside && isOutside(e)) dialog.close();
    };

    dialog.addEventListener("pointerdown", onPointerDown);
    dialog.addEventListener("pointerup", onPointerUp);
    return () => {
      dialog.removeEventListener("pointerdown", onPointerDown);
      dialog.removeEventListener("pointerup", onPointerUp);
    };
  }, []);

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    onClose();
  };

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRepos([]);
    setSelectedIds(new Set());
    setLoading(true);
    try {
      const list = await fetchPublicGitHubRepos(username);
      setRepos(list);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not fetch repositories from GitHub.",
      );
    } finally {
      setLoading(false);
    }
  };

  const toggleRepo = (id: number) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleConfirm = () => {
    const chosen = repos
      .filter((r) => selectedIds.has(r.id))
      .map(repoToProjectItem);
    if (chosen.length === 0) return;
    onImport(chosen);
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="github-modal-title"
      onClose={handleClose}
      className="app-dialog no-print"
      {...({ closedby: "any" } as Record<string, string>)}
    >
      <div className="flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <Github className="h-5 w-5 text-slate-900" aria-hidden="true" />
            <h1
              id="github-modal-title"
              className="text-base font-semibold text-slate-900"
            >
              Import projects from GitHub
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <p className="text-xs leading-relaxed text-slate-600">
            Your browser fetches public repositories directly from the GitHub
            public API (no token required). Selected repos are added as editable
            project entries.
          </p>

          <form onSubmit={handleFetch} className="mt-4 flex gap-2">
            <label htmlFor="gh-username" className="sr-only">
              GitHub username
            </label>
            <input
              id="gh-username"
              type="text"
              autoFocus
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter GitHub username (e.g. octocat)"
              className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-700/15"
            />
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Fetch
            </button>
          </form>

          {error && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {repos.length > 0 && (
            <div className="mt-4 space-y-2">
              <p className="text-xs font-medium text-slate-600 tabular-nums">
                Select repositories to import ({selectedIds.size} selected):
              </p>
              <div className="max-h-72 space-y-2 overflow-y-auto pr-1">
                {repos.map((repo) => {
                  const checked = selectedIds.has(repo.id);
                  return (
                    <label
                      key={repo.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                        checked
                          ? "border-blue-700 bg-blue-50/50"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleRepo(repo.id)}
                        className="mt-1 h-4 w-4 rounded border-slate-300 text-blue-700"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {repo.name}
                          </span>
                          {repo.fork && (
                            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-medium text-slate-500">
                              fork
                            </span>
                          )}
                          <span className="ml-auto inline-flex items-center gap-1 text-xs text-slate-500 tabular-nums">
                            <Star className="h-3 w-3" aria-hidden="true" />
                            {repo.stargazersCount}
                          </span>
                        </div>
                        {repo.description && (
                          <p className="mt-0.5 text-xs text-slate-600">
                            {repo.description}
                          </p>
                        )}
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {repo.language && (
                            <span className="rounded bg-blue-50 px-2 py-0.5 text-[11px] font-medium text-blue-700">
                              {repo.language}
                            </span>
                          )}
                          {repo.topics.slice(0, 4).map((topic) => (
                            <span
                              key={topic}
                              className="rounded bg-slate-100 px-2 py-0.5 text-[11px] text-slate-600"
                            >
                              {topic}
                            </span>
                          ))}
                        </div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-slate-200 bg-slate-50 px-5 py-3.5">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.size === 0}
            className="rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Import {selectedIds.size > 0 ? `(${selectedIds.size})` : "selected"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
