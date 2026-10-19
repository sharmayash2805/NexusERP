/// <reference types="vite/client" />

/**
 * NexusFlow SCM — Split Cloud Deployment Configuration (2025)
 * Supports:
 * 1. Unified Monolith / AI Studio Preview (default relative paths '')
 * 2. Split Hosting: Vercel (Frontend SPA) + Render (Express & Socket.io Backend)
 *    Configure VITE_API_URL in Vercel Environment Variables (e.g., https://nexusflow-scm-backend.onrender.com)
 */

const rawApiUrl =
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_BACKEND_URL ||
  '';

export const API_BASE_URL: string = rawApiUrl.replace(/\/+$/, '');

export const SOCKET_URL: string | undefined =
  (import.meta.env.VITE_SOCKET_URL || API_BASE_URL || undefined) as string | undefined;

export function apiUrl(path: string): string {
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_BASE_URL}${normalizedPath}`;
}
