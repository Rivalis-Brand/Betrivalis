import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Trophy, Users } from "lucide-react";
import type { SportsEvent } from "@shared/schema";
import { formatOdds, formatCrypto } from "@/lib/authUtils";

interface EventCardProps {
  event: SportsEvent;
  onPlaceBet: (event: SportsEvent, betType: string, selection: string, odds: number) => void;
}

const sportIcons: Record<string, string> = {
  NFL: "🏈",
  NBA: "🏀",
  SOCCER: "⚽",
  MLB: "⚾",
  NHL: "🏒",
};

export function EventCard({ event, onPlaceBet }: EventCardProps) {
  const isLive = event.status === "live";
  const isUpcoming = event.status === "upcoming";
  const startTime = new Date(event.startTime);
  
  const timeDisplay = isLive 
    ? "LIVE" 
    : startTime.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });

  const handleBetClick = (betType: string, selection: string, odds: string) => {
    onPlaceBet(event, betType, selection, parseFloat(odds));
  };

  return (
    <Card className="retro-card group transition-all duration-300" data-testid={`card-event-${event.id}`}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <div className="flex items-center gap-2">
          <span className="text-lg" role="img" aria-label={event.sport}>
            {sportIcons[event.sport] || "🏆"}
          </span>
          <span className="text-xs font-sans uppercase tracking-wider text-muted-foreground">
            {event.league}
          </span>
        </div>
        <Badge 
          variant={isLive ? "destructive" : "secondary"} 
          className={`font-mono text-xs ${isLive ? "pulse-live" : ""}`}
          data-testid={`badge-status-${event.id}`}
        >
          {isLive && <span className="mr-1 h-2 w-2 rounded-full bg-white animate-pulse inline-block" />}
          {timeDisplay}
        </Badge>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex-1 text-center">
            <p className="font-display text-lg font-semibold text-foreground" data-testid={`text-away-team-${event.id}`}>
              {event.awayTeam}
            </p>
            {isLive && event.awayScore !== null && (
              <p className="font-mono text-2xl font-bold text-primary neon-text" data-testid={`text-away-score-${event.id}`}>
                {event.awayScore}
              </p>
            )}
          </div>
          
          <div className="px-4">
            <span className="font-display text-lg text-muted-foreground">VS</span>
          </div>
          
          <div className="flex-1 text-center">
            <p className="font-display text-lg font-semibold text-foreground" data-testid={`text-home-team-${event.id}`}>
              {event.homeTeam}
            </p>
            {isLive && event.homeScore !== null && (
              <p className="font-mono text-2xl font-bold text-primary neon-text" data-testid={`text-home-score-${event.id}`}>
                {event.homeScore}
              </p>
            )}
          </div>
        </div>

        <Tabs defaultValue="moneyline" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-background">
            <TabsTrigger value="moneyline" className="text-xs font-sans uppercase">Moneyline</TabsTrigger>
            <TabsTrigger value="spread" className="text-xs font-sans uppercase">Spread</TabsTrigger>
            <TabsTrigger value="total" className="text-xs font-sans uppercase">Total</TabsTrigger>
          </TabsList>

          <TabsContent value="moneyline" className="mt-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("moneyline", "away", event.awayOdds)}
                disabled={!isUpcoming && !isLive}
                data-testid={`button-bet-away-ml-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">{event.awayTeam}</span>
                <span className={`font-mono font-bold ${parseFloat(event.awayOdds) >= 2 ? "odds-positive" : "odds-negative"}`}>
                  {formatOdds(event.awayOdds)}
                </span>
              </Button>
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("moneyline", "home", event.homeOdds)}
                disabled={!isUpcoming && !isLive}
                data-testid={`button-bet-home-ml-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">{event.homeTeam}</span>
                <span className={`font-mono font-bold ${parseFloat(event.homeOdds) >= 2 ? "odds-positive" : "odds-negative"}`}>
                  {formatOdds(event.homeOdds)}
                </span>
              </Button>
              {event.drawOdds && (
                <Button
                  variant="outline"
                  className="col-span-2 flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                  onClick={() => handleBetClick("moneyline", "draw", event.drawOdds!)}
                  disabled={!isUpcoming && !isLive}
                  data-testid={`button-bet-draw-ml-${event.id}`}
                >
                  <span className="text-xs text-muted-foreground">Draw</span>
                  <span className="font-mono font-bold odds-positive">
                    {formatOdds(event.drawOdds)}
                  </span>
                </Button>
              )}
            </div>
          </TabsContent>

          <TabsContent value="spread" className="mt-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("spread", "away", "1.91")}
                disabled={!isUpcoming && !isLive || !event.spreadAway}
                data-testid={`button-bet-away-spread-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">{event.awayTeam}</span>
                <span className="font-mono font-bold text-foreground">
                  {event.spreadAway ? (parseFloat(event.spreadAway) > 0 ? `+${event.spreadAway}` : event.spreadAway) : "N/A"}
                </span>
                <span className="font-mono text-xs text-muted-foreground">-110</span>
              </Button>
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("spread", "home", "1.91")}
                disabled={!isUpcoming && !isLive || !event.spreadHome}
                data-testid={`button-bet-home-spread-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">{event.homeTeam}</span>
                <span className="font-mono font-bold text-foreground">
                  {event.spreadHome ? (parseFloat(event.spreadHome) > 0 ? `+${event.spreadHome}` : event.spreadHome) : "N/A"}
                </span>
                <span className="font-mono text-xs text-muted-foreground">-110</span>
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="total" className="mt-3">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("over_under", "over", "1.91")}
                disabled={!isUpcoming && !isLive || !event.overUnder}
                data-testid={`button-bet-over-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">Over</span>
                <span className="font-mono font-bold text-foreground">
                  {event.overUnder || "N/A"}
                </span>
                <span className="font-mono text-xs text-muted-foreground">-110</span>
              </Button>
              <Button
                variant="outline"
                className="flex flex-col h-auto py-2 border-primary/30 hover:border-primary hover:neon-border-subtle"
                onClick={() => handleBetClick("over_under", "under", "1.91")}
                disabled={!isUpcoming && !isLive || !event.overUnder}
                data-testid={`button-bet-under-${event.id}`}
              >
                <span className="text-xs text-muted-foreground">Under</span>
                <span className="font-mono font-bold text-foreground">
                  {event.overUnder || "N/A"}
                </span>
                <span className="font-mono text-xs text-muted-foreground">-110</span>
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>

      <CardFooter className="flex items-center justify-between pt-0">
        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          <span className="font-mono">{formatCrypto(event.totalPool)} ETH Pool</span>
        </div>
        {isLive && (
          <Badge variant="outline" className="border-primary/50 text-primary animate-pulse">
            <Clock className="mr-1 h-3 w-3" />
            In Progress
          </Badge>
        )}
      </CardFooter>
    </Card>
  );
}
