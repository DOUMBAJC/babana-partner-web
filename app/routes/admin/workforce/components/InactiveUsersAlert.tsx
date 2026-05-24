import { AlertTriangle, UserMinus } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";

const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  admin: "Admin",
  ba: "BA",
  activateur: "Activateur",
  dsm: "DSM",
  pos: "POS",
  vendeur: "Vendeur",
  identificateur: "Identificateur",
  client: "Client",
  autre: "Autre",
};

interface InactiveUsersAlertProps {
  inactive: Array<{
    user_id: string;
    user_name: string;
    role: string;
    account_status: string;
  }>;
}

export function InactiveUsersAlert({ inactive }: InactiveUsersAlertProps) {
  if (inactive.length === 0) return null;

  return (
    <Card className="border-amber-500/20">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg text-amber-700 dark:text-amber-400">
          <AlertTriangle className="h-5 w-5" />
          Collaborateurs sans activité
          <Badge variant="outline" className="ml-1 border-amber-500/30 text-amber-700 dark:text-amber-400">
            {inactive.length}
          </Badge>
        </CardTitle>
        <CardDescription>
          Ces utilisateurs actifs n'ont encore soumis ou traité aucune requête d'activation
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {inactive.map((u) => (
            <div
              key={u.user_id}
              className="flex items-center gap-3 rounded-lg border border-amber-500/10 bg-amber-50/50 dark:bg-amber-500/5 px-3 py-2"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-amber-100 dark:bg-amber-500/10">
                <UserMinus className="h-4 w-4 text-amber-600 dark:text-amber-400" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{u.user_name}</p>
                <p className="text-xs text-muted-foreground">
                  {ROLE_LABELS[u.role] ?? u.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
