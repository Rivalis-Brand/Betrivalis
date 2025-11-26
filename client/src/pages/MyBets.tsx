import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { WagerHistory } from "@/components/WagerHistory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { formatCrypto } from "@/lib/authUtils";
import { Trophy, TrendingUp, TrendingDown, Percent } from "lucide-react";
import type { Wager, SportsEvent } from "@shared/schema";

interface WagerWithEvent extends Wager {
  event?: SportsEvent;
}

export default function MyBets() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, isLoading, toast]);

  const { data: wagers = [], isLoading: wagersLoading } = useQuery<WagerWithEvent[]>({
    queryKey: ["/api/wagers"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background grid-pattern">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="h-96 flex items-center justify-center">
            <div className="h-8 w-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        </main>
      </div>
    );
  }

  const totalWagered = parseFloat(user?.totalWagered || "0");
  const totalWon = parseFloat(user?.totalWon || "0");
  const winCount = user?.winCount || 0;
  const lossCount = user?.lossCount || 0;
  const totalBets = winCount + lossCount;
  const winRate = totalBets > 0 ? ((winCount / totalBets) * 100).toFixed(1) : "0.0";
  const profit = totalWon - totalWagered;

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider text-primary neon-text-subtle">
              My Bets
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Track your active wagers and betting history
            </p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <Card className="retro-card" data-testid="stat-total-wagered">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <TrendingUp className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Wagered</p>
                    <p className="font-mono text-lg font-bold text-foreground">
                      {formatCrypto(totalWagered)} ETH
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="retro-card" data-testid="stat-total-won">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-green-500/20">
                    <Trophy className="h-5 w-5 text-green-400" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Won</p>
                    <p className="font-mono text-lg font-bold text-green-400">
                      {formatCrypto(totalWon)} ETH
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="retro-card" data-testid="stat-profit">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${profit >= 0 ? "bg-green-500/20" : "bg-red-500/20"}`}>
                    {profit >= 0 ? (
                      <TrendingUp className="h-5 w-5 text-green-400" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-400" />
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Profit/Loss</p>
                    <p className={`font-mono text-lg font-bold ${profit >= 0 ? "text-green-400" : "text-red-400"}`}>
                      {profit >= 0 ? "+" : ""}{formatCrypto(profit)} ETH
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="retro-card" data-testid="stat-win-rate">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-lg bg-primary/20">
                    <Percent className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Win Rate</p>
                    <p className="font-mono text-lg font-bold text-primary">
                      {winRate}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {winCount}W - {lossCount}L
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <WagerHistory wagers={wagers} isLoading={wagersLoading} />
        </div>
      </main>
    </div>
  );
}
