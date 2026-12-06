/**
 * Typed REST client for InnovaLink FastAPI backend.
 */

const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000/api/v1";

export interface RewardSummary {
  id: number;
  reward_type: string;
  is_fixed_pay: boolean;
  amount_balboas: number;
  conditions: string;
  status: string;
  external_delivery_note?: string | null;
  winner_proposal_id?: number | null;
}

export interface ChallengeItem {
  id: number;
  company_id: number;
  company_name: string;
  company_logo?: string | null;
  company_province?: string | null;
  title: string;
  description: string;
  requirements: string;
  evaluation_criteria: string;
  category: string;
  estimated_duration: string;
  difficulty: string;
  deadline: string;
  status: string;
  created_at: string;
  reward?: RewardSummary | null;
}

export interface UserProfile {
  id: number;
  email: string;
  full_name: string;
  role: "empresa" | "solucionador" | "admin";
  two_factor_enabled?: boolean;
  organization_name?: string | null;
  province?: string | null;
}

export interface ProposalItem {
  id: number;
  challenge_id: number;
  solver_id: number;
  solver_name: string;
  title: string;
  summary: string;
  attachment_path?: string | null;
  status: string;
  created_at: string;
}

export interface SolverDirectoryItem {
  id: number;
  full_name: string;
  specialty: string;
  province: string;
  bio?: string | null;
  portfolio_url?: string | null;
  avatar_url?: string | null;
}

export interface CompanyDirectoryItem {
  id: number;
  organization_name: string;
  sector: string;
  province: string;
  bio?: string | null;
  logo_url?: string | null;
  challenges_count: number;
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string> | undefined),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ detail: "Error de servidor" }));
    throw new Error(err.detail || `Error HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}
