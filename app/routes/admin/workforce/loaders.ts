import { data } from "react-router";
import { createAuthenticatedApi, getCurrentUser } from "~/services/api.server";
import { getLanguage } from "~/services/session.server";
import { hasPermission } from "~/lib/permissions";
import type { Route } from "./+types/route";
import type { WorkforceLoaderData, WorkforceStats, WorkforceRoleStat, WorkforceUserStat } from "./types";
import type { User } from "~/types/auth.types";

export async function loader({ request }: Route.LoaderArgs) {
  await getLanguage(request);

  try {
    const user = await getCurrentUser(request);

    if (!user) {
      return data<WorkforceLoaderData>({ user: null, hasAccess: false, error: null, stats: null });
    }

    const canAccess =
      hasPermission(user, "view-users") ||
      hasPermission(user, "admin-access");

    if (!canAccess) {
      return data<WorkforceLoaderData>({
        user,
        hasAccess: false,
        error: "Accès refusé. Vous n'avez pas les permissions nécessaires.",
        stats: null,
      });
    }

    const api = await createAuthenticatedApi(request);

    const [usersRes, statsRes] = await Promise.allSettled([
      api.get("/admin/users?per_page=500&status=active"),
      api.get("/activation-requests/stats"),
    ]);

    // --- Extract users ---
    const usersPayload = usersRes.status === "fulfilled" ? usersRes.value.data : null;
    const rawUsers: any[] = extractList(usersPayload);

    // Also fetch all users (not just active) for full headcount
    const allUsersRes = await api.get("/admin/users?per_page=500").catch(() => null);
    const allRaw: any[] = extractList(allUsersRes?.data ?? null);

    // --- Headcount by status ---
    const total = allRaw.length;
    const active = allRaw.filter((u) => u.account_status === "active").length;
    const pending = allRaw.filter(
      (u) => u.account_status === "pending_verification" || u.account_status === "verified"
    ).length;
    const suspended = allRaw.filter(
      (u) => u.account_status === "suspended" || u.account_status === "rejected"
    ).length;

    // --- Role distribution ---
    const roleMap = new Map<string, WorkforceRoleStat>();
    for (const u of allRaw) {
      const roles: string[] = extractRoleSlugs(u.roles);
      for (const role of roles) {
        if (!roleMap.has(role)) {
          roleMap.set(role, { role, count: 0, active: 0, pending: 0, suspended: 0 });
        }
        const stat = roleMap.get(role)!;
        stat.count++;
        if (u.account_status === "active") stat.active++;
        else if (u.account_status === "pending_verification" || u.account_status === "verified") stat.pending++;
        else if (u.account_status === "suspended" || u.account_status === "rejected") stat.suspended++;
      }
    }
    const by_role: WorkforceRoleStat[] = Array.from(roleMap.values()).sort((a, b) => b.count - a.count);

    // --- Performance data from reports stats ---
    const statsPayload = statsRes.status === "fulfilled" ? statsRes.value.data : null;
    const reportsStats = statsPayload?.data ?? statsPayload ?? {};
    const byBa: any[] = reportsStats.by_ba ?? [];
    const byProcessor: any[] = reportsStats.by_processor ?? [];

    // Build performer lookup by user name (best we can without a unified ID)
    const performerMap = new Map<string, WorkforceUserStat>();

    for (const ba of byBa) {
      const key = ba.ba_id;
      performerMap.set(key, {
        user_id: ba.ba_id,
        user_name: ba.ba_name ?? "—",
        role: "ba",
        account_status: findUserStatus(allRaw, ba.ba_id, ba.ba_name),
        total: ba.total ?? 0,
        activated: ba.activated ?? 0,
        rejected: ba.rejected ?? 0,
        pending: ba.pending ?? 0,
      });
    }

    for (const proc of byProcessor) {
      const key = proc.processor_id;
      if (!performerMap.has(key)) {
        performerMap.set(key, {
          user_id: proc.processor_id,
          user_name: proc.processor_name ?? "—",
          role: proc.processor_role ?? "activateur",
          account_status: findUserStatus(allRaw, proc.processor_id, proc.processor_name),
          total: proc.total ?? 0,
          activated: proc.activated ?? 0,
          rejected: proc.rejected ?? 0,
          pending: 0,
        });
      }
    }

    const performers: WorkforceUserStat[] = Array.from(performerMap.values()).sort(
      (a, b) => b.total - a.total
    );

    // --- Inactive users: active users with 0 total in performer map ---
    const performerIds = new Set(performerMap.keys());
    const inactive = rawUsers
      .filter((u) => !performerIds.has(u.id))
      .map((u) => ({
        user_id: u.id,
        user_name: u.name ?? u.full_name ?? "—",
        role: extractRoleSlugs(u.roles)[0] ?? "autre",
        account_status: u.account_status ?? "active",
      }));

    const stats: WorkforceStats = { total, active, pending, suspended, by_role, performers, inactive };

    return data<WorkforceLoaderData>({ user, hasAccess: true, error: null, stats });
  } catch (error: any) {
    return data<WorkforceLoaderData>(
      {
        user: null,
        hasAccess: false,
        error: error?.response?.data?.message ?? error?.message ?? "Erreur lors du chargement",
        stats: null,
      },
      { status: 500 }
    );
  }
}

function extractList(payload: any): any[] {
  if (!payload) return [];
  const root = payload.data ?? payload;
  if (Array.isArray(root)) return root;
  if (Array.isArray(root?.data)) return root.data;
  if (Array.isArray(root?.data?.data)) return root.data.data;
  if (Array.isArray(payload?.data?.data)) return payload.data.data;
  return [];
}

function extractRoleSlugs(roles: unknown): string[] {
  if (!Array.isArray(roles)) return [];
  return roles
    .map((r) => (typeof r === "string" ? r : (r as any)?.slug ?? null))
    .filter(Boolean) as string[];
}

function findUserStatus(users: any[], id: string, name: string): string {
  const match = users.find((u) => u.id === id || u.name === name);
  return match?.account_status ?? "active";
}
