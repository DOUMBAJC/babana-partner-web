import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { PieChart } from "lucide-react";
import type { WorkforceRoleStat } from "../types";

const ROLE_CONFIG: Record<string, { label: string; color: string }> = {
  super_admin: { label: "Super Admin", color: "bg-purple-500/10 text-purple-700 border-purple-500/20" },
  admin:       { label: "Admin",       color: "bg-blue-500/10 text-blue-700 border-blue-500/20" },
  ba:          { label: "BA",          color: "bg-babana-cyan/10 text-babana-cyan border-babana-cyan/20" },
  activateur:  { label: "Activateur",  color: "bg-orange-500/10 text-orange-700 border-orange-500/20" },
  dsm:         { label: "DSM",         color: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20" },
  pos:         { label: "POS",         color: "bg-green-500/10 text-green-700 border-green-500/20" },
  vendeur:     { label: "Vendeur",     color: "bg-teal-500/10 text-teal-700 border-teal-500/20" },
  identificateur: { label: "Identificateur", color: "bg-pink-500/10 text-pink-700 border-pink-500/20" },
  client:      { label: "Client",      color: "bg-slate-500/10 text-slate-700 border-slate-500/20" },
  autre:       { label: "Autre",       color: "bg-muted text-muted-foreground border-border" },
};

interface RoleDistributionProps {
  by_role: WorkforceRoleStat[];
  total: number;
}

export function RoleDistribution({ by_role, total }: RoleDistributionProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <PieChart className="h-5 w-5 text-babana-cyan" />
          Répartition par rôle
        </CardTitle>
        <CardDescription>Distribution de l'effectif selon les rôles attribués</CardDescription>
      </CardHeader>
      <CardContent>
        {by_role.length === 0 ? (
          <p className="text-sm text-muted-foreground italic text-center py-6">
            Aucune donnée disponible
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {by_role.map((r) => {
              const cfg = ROLE_CONFIG[r.role] ?? ROLE_CONFIG.autre;
              const pct = total > 0 ? Math.round((r.count / total) * 100) : 0;
              return (
                <div
                  key={r.role}
                  className={`flex items-center justify-between rounded-lg border p-3 ${cfg.color}`}
                >
                  <div className="space-y-1">
                    <p className="text-sm font-semibold">{cfg.label}</p>
                    <div className="flex items-center gap-2 text-xs opacity-80">
                      <span className="text-green-600 font-medium">{r.active} actifs</span>
                      {r.pending > 0 && (
                        <span className="text-amber-600 font-medium">{r.pending} att.</span>
                      )}
                      {r.suspended > 0 && (
                        <span className="text-red-600 font-medium">{r.suspended} susp.</span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <Badge variant="secondary" className="font-bold text-sm">
                      {r.count}
                    </Badge>
                    <span className="text-xs opacity-60">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
