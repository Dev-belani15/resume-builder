"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Github,
  Loader2,
  Search,
  Star,
  X,
} from "lucide-react";
import {
  fetchPublicGitHubRepos,
  repoToProjectItem,
  type GitHubRepoSummary,
} from "@/lib/github";
import type { ProjectItem } from "@/lib/resume";
import { RepoListSkeleton } from "./Skeletons";

const PAGE_SIZE = 6;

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
  const [filter, setFilter] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [repos, setRepos] = useState<GitHubRepoSummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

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

  const filteredRepos = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return repos;
    return repos.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        (r.language ?? "").toLowerCase().includes(q) ||
        r.topics.some((t) => t.toLowerCase().includes(q)),
    );
  }, [repos, filter]);

  const totalPages = Math.max(1, Math.ceil(filteredRepos.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredRepos.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE,
  );

  const handleClose = () => {
    const dialog = dialogRef.current;
    if (dialog) dialog.returnValue = "";
    onClose();
  };

  const handleFetch = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setRepos([]);
    setFilter("");
    setPage(1);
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
      <div className="flex max-h-[82dvh] w-full flex-col overflow-hidden rounded-lg border border-[#E4E1D9] bg-white shadow-2xl dark:border-[#3A3832] dark:bg-[#141413]">
        <div className="flex items-center justify-between border-b border-[#E4E1D9] px-5 py-4 dark:border-[#2C2B27]">
          <div className="flex items-center gap-2.5">
            <Github className="h-5 w-5 text-[#141413] dark:text-[#F4F3EE]" aria-hidden="true" />
            <h1
              id="github-modal-title"
              className="text-base font-semibold text-[#141413] dark:text-[#F4F3EE]"
            >
              Import projects from GitHub
            </h1>
          </div>
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close dialog"
            className="rounded-lg p-1.5 text-[#6B665F] hover:bg-[#EFECE6] hover:text-[#141413] dark:text-[#8A847A] dark:hover:bg-[#262522] dark:hover:text-white"
          >
            <X className="h-4.5 w-4.5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5">
          <p className="text-xs leading-relaxed text-[#57534E] dark:text-[#8A847A]">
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
              className="flex-1 rounded-lg border border-[#E4E1D9] bg-[#F2F0EB] px-3 py-2 text-sm text-[#141413] placeholder:text-[#8A847A] focus:border-[#1B4332] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B4332]/15 dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:text-[#F4F3EE] dark:focus:bg-[#1F1F1C]"
            />
            <button
              type="submit"
              disabled={loading || !username.trim()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#141413] px-4 py-2 text-sm font-medium text-white hover:bg-[#262522] disabled:cursor-not-allowed disabled:opacity-50 dark:bg-[#74C69D] dark:text-[#111110] dark:hover:bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110]"
            >
              {loading && (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              )}
              Fetch
            </button>
          </form>

          {loading && <RepoListSkeleton />}

          {error && !loading && (
            <div
              role="alert"
              className="mt-4 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900/70 dark:bg-red-950/50 dark:text-red-300"
            >
              <AlertTriangle
                className="mt-0.5 h-4 w-4 shrink-0 text-red-600 dark:text-red-400"
                aria-hidden="true"
              />
              <span>{error}</span>
            </div>
          )}

          {!loading && repos.length > 0 && (
            <div className="mt-4 space-y-3">
              {/* Filter + selection count */}
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 min-w-[180px]">
                  <Search
                    className="pointer-events-none absolute left-2.5 top-2.5 h-3.5 w-3.5 text-[#8A847A]"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={filter}
                    onChange={(e) => {
                      setFilter(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Filter repos by name, tech, or topic…"
                    aria-label="Filter repositories"
                    className="w-full rounded-lg border border-[#E4E1D9] bg-[#F2F0EB] py-1.5 pl-8 pr-3 text-xs text-[#141413] placeholder:text-[#8A847A] focus:border-[#1B4332] focus:bg-white focus:outline-none dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:text-[#F4F3EE]"
                  />
                </div>
                <p className="text-xs font-medium text-[#57534E] tabular-nums dark:text-[#8A847A]">
                  {selectedIds.size} selected · {filteredRepos.length} shown
                </p>
              </div>

              {pageItems.length === 0 ? (
                <p className="rounded-xl border border-dashed border-[#E4E1D9] px-4 py-6 text-center text-xs text-[#6B665F] dark:border-[#3A3832] dark:text-[#8A847A]">
                  No repositories match &ldquo;{filter}&rdquo;.
                </p>
              ) : (
                <div className="space-y-2">
                  {pageItems.map((repo) => {
                    const checked = selectedIds.has(repo.id);
                    return (
                      <label
                        key={repo.id}
                        className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition-colors ${
                          checked
                            ? "border-[#1B4332] bg-[#EEF4F0]/60 dark:border-[#74C69D] dark:bg-[#14261D]/70"
                            : "border-[#E4E1D9] bg-white hover:bg-[#F2F0EB] dark:border-[#2C2B27] dark:bg-[#141413] dark:hover:bg-[#262522]/70"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleRepo(repo.id)}
                          className="mt-1 h-4 w-4 rounded border-[#D5D0C5] text-[#1B4332] dark:text-[#74C69D]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-semibold text-[#141413] dark:text-[#F4F3EE]">
                              {repo.name}
                            </span>
                            {repo.fork && (
                              <span className="rounded bg-[#EFECE6] px-1.5 py-0.5 text-[10px] font-medium text-[#6B665F] dark:bg-[#1F1F1C] dark:text-[#8A847A]">
                                fork
                              </span>
                            )}
                            <span className="ml-auto inline-flex items-center gap-1 text-xs text-[#6B665F] tabular-nums dark:text-[#8A847A]">
                              <Star className="h-3 w-3" aria-hidden="true" />
                              {repo.stargazersCount}
                            </span>
                          </div>
                          {repo.description && (
                            <p className="mt-0.5 text-xs text-[#57534E] dark:text-[#8A847A]">
                              {repo.description}
                            </p>
                          )}
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {repo.language && (
                              <span className="rounded bg-[#EEF4F0] px-2 py-0.5 text-[11px] font-medium text-[#1B4332] dark:text-[#74C69D] dark:bg-[#14261D]/80 ">
                                {repo.language}
                              </span>
                            )}
                            {repo.topics.slice(0, 4).map((topic) => (
                              <span
                                key={topic}
                                className="rounded bg-[#EFECE6] px-2 py-0.5 text-[11px] text-[#57534E] dark:bg-[#1F1F1C] dark:text-[#C9C6BE]"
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
              )}

              {/* Pagination bar */}
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-1 text-xs text-[#57534E] dark:text-[#8A847A]">
                  <span className="tabular-nums">
                    Page {safePage} of {totalPages}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={safePage <= 1}
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E1D9] bg-white px-2.5 py-1 font-medium hover:bg-[#F2F0EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:hover:bg-[#2C2B27]"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                      Prev
                    </button>
                    <button
                      type="button"
                      disabled={safePage >= totalPages}
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      className="inline-flex items-center gap-1 rounded-md border border-[#E4E1D9] bg-white px-2.5 py-1 font-medium hover:bg-[#F2F0EB] disabled:cursor-not-allowed disabled:opacity-40 dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:hover:bg-[#2C2B27]"
                    >
                      Next
                      <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-[#E4E1D9] bg-[#F2F0EB] px-5 py-3.5 dark:border-[#2C2B27] dark:bg-[#111110]">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            className="rounded-lg border border-[#E4E1D9] bg-white px-3.5 py-2 text-sm font-medium text-[#3F3D39] hover:bg-[#F2F0EB] dark:border-[#3A3832] dark:bg-[#1F1F1C] dark:text-[#E5E3DC] dark:hover:bg-[#2C2B27]"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={selectedIds.size === 0}
            className="rounded-lg bg-[#1B4332] dark:bg-[#74C69D] dark:text-[#111110] px-4 py-2 text-sm font-medium text-white hover:bg-[#143225] dark:hover:bg-[#95D5B2] disabled:cursor-not-allowed disabled:opacity-50"
          >
            Import {selectedIds.size > 0 ? `(${selectedIds.size})` : "selected"}
          </button>
        </div>
      </div>
    </dialog>
  );
}
