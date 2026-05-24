import { Users, UserCheck, Clock, UserX } from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";

interface WorkforceOverviewProps {
  total: number;
  active: number;
  pending: number;
  suspended: number;
}

export function WorkforceOverview({ total, active, pending, suspended }: WorkforceOverviewProps) {
  const cards = [
    {
      label: "Effectif total",
      value: total,
      icon: Users,
      color: "text-babana-cyan",
      bg: "bg-babana-cyan/10",
      border: "border-babana-cyan/20",
    },
    {
      label: "Actifs",
      value: active,
      icon: UserCheck,
      color: "text-green-600",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
    },
    {
      label: "En attente",
      value: pending,
      icon: Clock,
      color: "text-amber-600",
      bg: "bg-amber-500/10",
      border: "border-amber-500/20",
    },
    {
      label: "Suspendus / Rejetés",
      value: suspended,
      icon: UserX,
      color: "text-red-600",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {cards.map((card) => (
        <Card key={card.label} className={`border ${card.border}`}>
          <CardContent className="p-4 sm:p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-xs sm:text-sm text-muted-foreground">{card.label}</p>
                <p className={`text-2xl sm:text-3xl font-bold mt-1 ${card.color}`}>{card.value}</p>
              </div>
              <div className={`p-2 rounded-lg ${card.bg}`}>
                <card.icon className={`h-5 w-5 ${card.color}`} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
