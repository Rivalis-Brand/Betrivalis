import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle, XCircle, Clock, History, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { formatCrypto, formatOdds } from "@/lib/authUtils";
import type { Wager, SportsEvent } from "@shared/schema";

interface WagerWithEvent extends Wager {
  event?: SportsEvent;
}

interface WagerHistoryProps {
  wagers: WagerWithEvent[];
  isLoading: boolean;
}

export function WagerHistory({ wagers, isLoading }: WagerHistoryProps) {
  const { toast } = useToast();

  const pendingWagers = wagers.filter((w) => w.status === "pending");
  const completedWagers = wagers.filter((w) => w.status === "won" || w.status === "lost");

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Transaction ID copied to clipboard",
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "won":
        return (
          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
            <CheckCircle className="mr-1 h-3 w-3" />
            Won
          </Badge>
        );
      case "lost":
        return (
          <Badge className="bg-red-500/20 text-red-400 border-red-500/30">
            <XCircle className="mr-1 h-3 w-3" />
            Lost
          </Badge>
        );
      case "pending":
        return (
          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      default:
        return (
          <Badge variant="secondary">
            {status}
          </Badge>
        );
    }
  };

  const getSelectionLabel = (wager: WagerWithEvent) => {
    if (!wager.event) return wager.selection;
    
    switch (wager.betType) {
      case "moneyline":
        return wager.selection === "home" 
          ? wager.event.homeTeam 
          : wager.selection === "away" 
            ? wager.event.awayTeam 
            : "Draw";
      case "spread":
        const spread = wager.selection === "home" ? wager.event.spreadHome : wager.event.spreadAway;
        const team = wager.selection === "home" ? wager.event.homeTeam : wager.event.awayTeam;
        return `${team} ${parseFloat(spread || "0") > 0 ? "+" : ""}${spread}`;
      case "over_under":
        return `${wager.selection === "over" ? "Over" : "Under"} ${wager.event.overUnder}`;
      default:
        return wager.selection;
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const WagerList = ({ items }: { items: WagerWithEvent[] }) => (
    <div className="space-y-3">
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <History className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground">No wagers found</p>
        </div>
      ) : (
        items.map((wager) => (
          <Card 
            key={wager.id} 
            className="bg-background border-primary/20"
            data-testid={`wager-history-item-${wager.id}`}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-2">
                    {getStatusBadge(wager.status || "pending")}
                    <span className="text-xs text-muted-foreground">
                      {wager.createdAt && formatDate(wager.createdAt.toString())}
                    </span>
                  </div>
                  
                  {wager.event && (
                    <p className="text-xs text-muted-foreground font-sans uppercase truncate">
                      {wager.event.awayTeam} @ {wager.event.homeTeam}
                    </p>
                  )}
                  
                  <p className="text-sm font-medium text-foreground mt-1">
                    {getSelectionLabel(wager)}
                  </p>
                  
                  <div className="flex items-center gap-4 mt-2 text-xs">
                    <span className="text-muted-foreground">
                      Type: <span className="text-foreground capitalize">{wager.betType?.replace("_", "/")}</span>
                    </span>
                    <span className={`font-mono ${parseFloat(wager.odds) >= 2 ? "text-green-400" : "text-primary"}`}>
                      {formatOdds(wager.odds)}
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <p className="text-xs text-muted-foreground">Stake</p>
                  <p className="font-mono text-sm font-semibold text-foreground">
                    {formatCrypto(wager.amount)} ETH
                  </p>
                  
                  {wager.status === "won" && (
                    <>
                      <p className="text-xs text-muted-foreground mt-2">Payout</p>
                      <p className="font-mono text-sm font-bold text-green-400">
                        +{formatCrypto(wager.potentialPayout)} ETH
                      </p>
                    </>
                  )}
                  
                  {wager.status === "lost" && (
                    <>
                      <p className="text-xs text-muted-foreground mt-2">Lost</p>
                      <p className="font-mono text-sm font-bold text-red-400">
                        -{formatCrypto(wager.amount)} ETH
                      </p>
                    </>
                  )}
                  
                  {wager.status === "pending" && (
                    <>
                      <p className="text-xs text-muted-foreground mt-2">Potential</p>
                      <p className="font-mono text-sm font-bold text-primary">
                        {formatCrypto(wager.potentialPayout)} ETH
                      </p>
                    </>
                  )}
                </div>
              </div>

              {wager.id && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-primary/10">
                  <span className="text-xs text-muted-foreground">ID:</span>
                  <code className="text-xs font-mono text-muted-foreground truncate flex-1">
                    {wager.id.slice(0, 16)}...
                  </code>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-6 w-6"
                    onClick={() => copyToClipboard(wager.id)}
                    data-testid={`button-copy-wager-id-${wager.id}`}
                  >
                    <Copy className="h-3 w-3" />
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        ))
      )}
    </div>
  );

  if (isLoading) {
    return (
      <Card className="retro-card" data-testid="wager-history-loading">
        <CardHeader>
          <CardTitle className="font-display text-lg uppercase tracking-wider text-primary neon-text-subtle">
            Wager History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-24 rounded-lg bg-muted animate-pulse" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="retro-card" data-testid="wager-history">
      <CardHeader>
        <CardTitle className="font-display text-lg uppercase tracking-wider text-primary neon-text-subtle">
          Wager History
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="all" className="w-full">
          <TabsList className="grid w-full grid-cols-3 bg-background mb-4">
            <TabsTrigger value="all" className="text-xs font-sans uppercase">
              All ({wagers.length})
            </TabsTrigger>
            <TabsTrigger value="pending" className="text-xs font-sans uppercase">
              Pending ({pendingWagers.length})
            </TabsTrigger>
            <TabsTrigger value="completed" className="text-xs font-sans uppercase">
              Completed ({completedWagers.length})
            </TabsTrigger>
          </TabsList>

          <ScrollArea className="h-[400px]">
            <TabsContent value="all" className="mt-0">
              <WagerList items={wagers} />
            </TabsContent>
            <TabsContent value="pending" className="mt-0">
              <WagerList items={pendingWagers} />
            </TabsContent>
            <TabsContent value="completed" className="mt-0">
              <WagerList items={completedWagers} />
            </TabsContent>
          </ScrollArea>
        </Tabs>
      </CardContent>
    </Card>
  );
}
