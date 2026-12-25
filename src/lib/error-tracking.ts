export interface SafeErrorContext {
  area: string;
  action?: string;
  code?: string;
}

/**
 * Privacy-safe error reporting hook.
 * NEVER attaches resume text, personal details, form payloads, or API keys.
 * If NEXT_PUBLIC_ERROR_ENDPOINT is configured, sends a minimal anonymous error event
 * via navigator.sendBeacon (non-blocking). Otherwise no network request is made.
 */
export function captureError(error: unknown, context: SafeErrorContext): void {
  if (typeof window === "undefined") return;

  const endpoint = process.env.NEXT_PUBLIC_ERROR_ENDPOINT?.trim();
  if (!endpoint) return;

  const safePayload = {
    area: context.area,
    action: context.action ?? "unknown",
    code: context.code ?? "CLIENT_ERROR",
    name: error instanceof Error ? error.name : "Error",
    route: window.location.pathname,
    timestamp: new Date().toISOString(),
  };

  try {
    const blob = new Blob([JSON.stringify(safePayload)], {
      type: "application/json",
    });
    navigator.sendBeacon?.(endpoint, blob);
  } catch {
    // Error tracking must never crash the user's session
  }
}
