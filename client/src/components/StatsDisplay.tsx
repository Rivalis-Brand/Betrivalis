import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, Trophy, Coins } from "lucide-react";
import { formatCrypto } from "@/lib/authUtils";

interface StatsDisplayProps {
  activeWagers: number;
  totalPool: string;
  winnersToday: number;
  liveEvents: number;
}

export function StatsDisplay({
  activeWagers,
  totalPool,
  winnersToday,
  liveEvents,
}: StatsDisplayProps) {
  const stats = [
    {
      label: "Active Wagers",
      value: activeWagers.toLocaleString(),
      icon: TrendingUp,
      color: "text-primary",
    },
    {
      label: "Total Pool",
      value: `${formatCrypto(totalPool)} ETH`,
      icon: Coins,
      color: "text-green-400",
    },
    {
      label: "Winners Today",
      value: winnersToday.toLocaleString(),
      icon: Trophy,
      color: "text-yellow-400",
    },
    {
      label: "Live Events",
      value: liveEvents.toString(),
      icon: Users,
      color: "text-primary",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4" data-testid="stats-display">
      {stats.map((stat, index) => (
        <Card 
          key={stat.label} 
          className="retro-card overflow-visible"
          data-testid={`stat-card-${index}`}
        >
          <CardContent className="flex items-center gap-3 p-4">
            <div className={`p-2 rounded-lg bg-card border border-primary/30 ${stat.color}`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-sans uppercase tracking-wide">
                {stat.label}
              </p>
              <p className={`font-mono text-lg font-bold ${stat.color} count-up`}>
                {stat.value}
              </p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
