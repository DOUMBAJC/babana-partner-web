import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/ui/table";
import { Badge } from "~/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { TrendingUp, TrendingDown, Trophy, Users } from "lucide-react";
import type { WorkforceUserStat } from "../types";

const ROLE_LABELS: Record<string, { label: string; color: string }> = {
  super_admin: { label: "Super Admin", color: "bg-purple-500/10 text-purple-700 border-purple-500/20" },
  admin:       { label: "Admin",       color: "bg-blue-500/10 text-blue-700 border-blue-500/20" },
  ba:          { label: "BA",          color: "bg-babana-cyan/10 text-babana-cyan border-babana-cyan/20" },
  activateur:  { label: "Activateur",  color: "bg-orange-500/10 text-orange-700 border-orange-500/20" },
  dsm:         { label: "DSM",         color: "bg-indigo-500/10 text-indigo-700 border-indigo-500/20" },
  pos:         { label: "POS",         color: "bg-green-500/10 text-green-700 border-green-500/20" },
  vendeur:     { label: "Vendeur",     color: "bg-teal-500/10 text-teal-700 border-teal-500/20" },
  identificateur: { label: "Identificateur", color: "bg-pink-500/10 text-pink-700 border-pink-500/20" },
};

const STATUS_LABELS: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  active:               { label: "Actif",          variant: "default" },
  verified:             { label: "Vérifié",         variant: "secondary" },
  pending_verification: { label: "En attente",      variant: "outline" },
  suspended:            { label: "Suspendu",        variant: "destructive" },
  rejected:             { label: "Rejeté",          variant: "destructive" },
};

interface WorkforceTableProps {
  performers: WorkforceUserStat[];
}

export function WorkforceTable({ performers }: WorkforceTableProps) {
  const sorted = [...performers].sort((a, b) => {
    const rateA = a.total > 0 ? a.activated / a.total : 0;
    const rateB = b.total > 0 ? b.activated / b.total : 0;
    if (rateB !== rateA) return rateB - rateA;
    return b.total - a.total;
  });

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Trophy className="h-5 w-5 text-amber-500" />
          Performance de l'effectif actif
        </CardTitle>
        <CardDescription>
          Classement des collaborateurs ayant traité des requêtes d'activation
        </CardDescription>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/40">
                <TableHead className="text-xs font-bold w-12 text-center">#</TableHead>
                <TableHead className="text-xs font-bold">Collaborateur</TableHead>
                <TableHead className="text-xs font-bold hidden sm:table-cell">Rôle</TableHead>
                <TableHead className="text-xs font-bold hidden md:table-cell">Statut</TableHead>
                <TableHead className="text-xs font-bold text-center">Total</TableHead>
                <TableHead className="text-xs font-bold text-center hidden sm:table-cell">Activés</TableHead>
                <TableHead className="text-xs font-bold text-center hidden sm:table-cell">Rejetés</TableHead>
                <TableHead className="text-xs font-bold text-center">Taux</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sorted.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-muted-foreground">
                    <div className="flex flex-col items-center gap-2">
                      <Users className="h-10 w-10 opacity-20" />
                      <p className="italic text-sm">Aucun collaborateur actif pour le moment</p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                sorted.map((p, idx) => {
                  const rate = p.total > 0 ? ((p.activated / p.total) * 100).toFixed(1) : "0";
                  const isGood = parseFloat(rate) >= 70;
                  const roleCfg = ROLE_LABELS[p.role] ?? { label: p.role, color: "bg-muted text-muted-foreground" };
                  const statusCfg = STATUS_LABELS[p.account_status] ?? { label: p.account_status, variant: "outline" as const };
                  const rank = idx + 1;

                  return (
                    <TableRow key={p.user_id} className="hover:bg-muted/30 transition-colors">
                      <TableCell className="text-center">
                        {rank === 1 ? <span className="text-lg">🥇</span>
                          : rank === 2 ? <span className="text-lg">🥈</span>
                          : rank === 3 ? <span className="text-lg">🥉</span>
                          : <span className="text-xs font-bold text-muted-foreground">#{rank}</span>}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm">{p.user_name}</span>
                          <span className="text-xs text-muted-foreground sm:hidden">
                            {p.activated} act. · {p.rejected} rej.
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant="outline" className={`text-[10px] font-bold uppercase tracking-wide ${roleCfg.color}`}>
                          {roleCfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell">
                        <Badge variant={statusCfg.variant} className="text-xs">
                          {statusCfg.label}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="secondary" className="font-bold">{p.total}</Badge>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <div className="flex items-center justify-center gap-1 text-green-600 font-semibold text-sm">
                          <TrendingUp className="h-3.5 w-3.5" />
                          {p.activated}
                        </div>
                      </TableCell>
                      <TableCell className="text-center hidden sm:table-cell">
                        <div className="flex items-center justify-center gap-1 text-red-600 font-semibold text-sm">
                          <TrendingDown className="h-3.5 w-3.5" />
                          {p.rejected}
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex flex-col items-center gap-1">
                          <Badge
                            variant={isGood ? "default" : "destructive"}
                            className={`text-xs font-bold ${isGood ? "bg-green-500 hover:bg-green-600" : ""}`}
                          >
                            {rate}%
                          </Badge>
                          <div className="w-14 h-1.5 bg-muted rounded-full overflow-hidden hidden sm:block">
                            <div
                              className={`h-full rounded-full ${isGood ? "bg-green-500" : "bg-red-500"}`}
                              style={{ width: `${rate}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
