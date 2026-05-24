import { useNavigate } from "react-router";
import type { Route } from "./+types/route";
import { Layout, ProtectedRoute } from "~/components";
import {
  Button,
  Card,
  CardContent,
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
  Toaster,
} from "~/components";
import { usePageTitle } from "~/hooks";
import { RefreshCcw, Users2, AlertCircle } from "lucide-react";
import {
  WorkforceOverview,
  RoleDistribution,
  WorkforceTable,
  InactiveUsersAlert,
} from "./components";
import { loader } from "./loaders";
import type { WorkforceLoaderData } from "./types";

export { loader };

export default function WorkforcePage({ loaderData }: Route.ComponentProps) {
  usePageTitle("Analyse de l'Effectif");

  const ld = loaderData as unknown as WorkforceLoaderData;

  if (!ld || !("hasAccess" in ld)) {
    return null;
  }

  return (
    <Layout>
      <Toaster />
      <ProtectedRoute permission="view-users">
        <WorkforceContent loaderData={ld} />
      </ProtectedRoute>
    </Layout>
  );
}

function WorkforceContent({ loaderData }: { loaderData: WorkforceLoaderData }) {
  const navigate = useNavigate();

  const handleRefresh = () => navigate(".", { replace: true });

  if (!loaderData.hasAccess) {
    return (
      <div className="container mx-auto py-16 px-4 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Accès refusé</h2>
        <p className="text-muted-foreground">{loaderData.error ?? "Vous n'avez pas les permissions nécessaires."}</p>
      </div>
    );
  }

  if (loaderData.error && !loaderData.stats) {
    return (
      <div className="container mx-auto py-16 px-4 text-center">
        <AlertCircle className="mx-auto h-12 w-12 text-destructive mb-4" />
        <h2 className="text-xl font-semibold mb-2">Erreur</h2>
        <p className="text-muted-foreground">{loaderData.error}</p>
      </div>
    );
  }

  const stats = loaderData.stats!;

  return (
    <div className="container mx-auto space-y-4 sm:space-y-6 py-4 sm:py-6 md:py-8 px-3 sm:px-4">
      {/* Breadcrumb */}
      <Breadcrumb>
        <BreadcrumbList>
          <BreadcrumbItem>
            <BreadcrumbLink href="/admin">Administration</BreadcrumbLink>
          </BreadcrumbItem>
          <BreadcrumbSeparator />
          <BreadcrumbItem>
            <BreadcrumbPage>Analyse de l'Effectif</BreadcrumbPage>
          </BreadcrumbItem>
        </BreadcrumbList>
      </Breadcrumb>

      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-babana-cyan/10">
            <Users2 className="h-7 w-7 text-babana-cyan" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Analyse de l'Effectif</h1>
            <p className="text-sm text-muted-foreground mt-0.5">
              Vue consolidée de vos équipes et de leurs performances
            </p>
          </div>
        </div>
        <Button variant="outline" size="sm" onClick={handleRefresh} className="shrink-0">
          <RefreshCcw className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Actualiser</span>
        </Button>
      </div>

      {/* KPI Cards */}
      <WorkforceOverview
        total={stats.total}
        active={stats.active}
        pending={stats.pending}
        suspended={stats.suspended}
      />

      {/* Role Distribution */}
      <RoleDistribution by_role={stats.by_role} total={stats.total} />

      {/* Performance Table */}
      <WorkforceTable performers={stats.performers} />

      {/* Inactive Users */}
      <InactiveUsersAlert inactive={stats.inactive} />

      {/* Footer */}
      <Card className="border-muted/50">
        <CardContent className="py-3 px-4">
          <p className="text-xs text-muted-foreground text-center">
            Données calculées à partir des requêtes d'activation enregistrées dans le système
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
