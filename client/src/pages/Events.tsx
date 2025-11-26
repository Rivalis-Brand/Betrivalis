import { useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { EventCard } from "@/components/EventCard";
import { BettingSlip, type BetSelection } from "@/components/BettingSlip";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Search, Filter, Calendar } from "lucide-react";
import type { SportsEvent } from "@shared/schema";

export default function Events() {
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  const [selectedSport, setSelectedSport] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [betSelections, setBetSelections] = useState<BetSelection[]>([]);

  const { data: events = [], isLoading } = useQuery<SportsEvent[]>({
    queryKey: ["/api/events"],
  });

  const placeBetsMutation = useMutation({
    mutationFn: async (bets: { eventId: string; betType: string; selection: string; odds: number; amount: number }[]) => {
      return apiRequest("POST", "/api/wagers", { bets });
    },
    onSuccess: () => {
      toast({
        title: "Bets Placed!",
        description: "Your bets have been placed successfully.",
      });
      setBetSelections([]);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/wagers"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to place bets. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handlePlaceBet = useCallback((event: SportsEvent, betType: string, selection: string, odds: number) => {
    const existingIndex = betSelections.findIndex(
      (s) => s.event.id === event.id && s.betType === betType && s.selection === selection
    );

    if (existingIndex >= 0) {
      setBetSelections((prev) => prev.filter((_, i) => i !== existingIndex));
      return;
    }

    const newSelection: BetSelection = {
      id: `${event.id}-${betType}-${selection}`,
      event,
      betType,
      selection,
      odds,
      amount: 0,
    };

    setBetSelections((prev) => [...prev, newSelection]);
    toast({
      title: "Bet Added",
      description: `Added ${selection} to your slip`,
    });
  }, [betSelections, toast]);

  const handleRemoveBet = (id: string) => {
    setBetSelections((prev) => prev.filter((s) => s.id !== id));
  };

  const handleUpdateAmount = (id: string, amount: number) => {
    setBetSelections((prev) =>
      prev.map((s) => (s.id === id ? { ...s, amount } : s))
    );
  };

  const handleClearAll = () => {
    setBetSelections([]);
  };

  const handlePlaceBets = () => {
    const bets = betSelections
      .filter((s) => s.amount > 0)
      .map((s) => ({
        eventId: s.event.id,
        betType: s.betType,
        selection: s.selection,
        odds: s.odds,
        amount: s.amount,
      }));

    if (bets.length === 0) {
      toast({
        title: "No Bets",
        description: "Please enter an amount for at least one bet.",
        variant: "destructive",
      });
      return;
    }

    placeBetsMutation.mutate(bets);
  };

  const filteredEvents = events.filter((event) => {
    const matchesSport = selectedSport === "all" || event.sport.toLowerCase() === selectedSport.toLowerCase();
    const matchesStatus = statusFilter === "all" || event.status === statusFilter;
    const matchesSearch = searchQuery === "" || 
      event.homeTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.awayTeam.toLowerCase().includes(searchQuery.toLowerCase()) ||
      event.league.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesSport && matchesStatus && matchesSearch;
  });

  const sports = ["all", ...new Set(events.map((e) => e.sport))];
  const liveCount = events.filter((e) => e.status === "live").length;
  const upcomingCount = events.filter((e) => e.status === "upcoming").length;

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <Header />

      <main className="container mx-auto px-4 py-6 lg:pr-[22rem]">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider text-primary neon-text-subtle">
                All Events
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Browse and bet on all available sports events
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="destructive" className="pulse-live">
                <span className="mr-1 h-2 w-2 rounded-full bg-white animate-pulse inline-block" />
                {liveCount} Live
              </Badge>
              <Badge variant="secondary">
                <Calendar className="mr-1 h-3 w-3" />
                {upcomingCount} Upcoming
              </Badge>
            </div>
          </div>

          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search teams or leagues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 retro-input"
                data-testid="input-search-events"
              />
            </div>
            
            <div className="flex gap-2">
              <Button
                variant={statusFilter === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("all")}
                className={statusFilter === "all" ? "neon-border-subtle" : "border-primary/30"}
                data-testid="filter-status-all"
              >
                All
              </Button>
              <Button
                variant={statusFilter === "live" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("live")}
                className={statusFilter === "live" ? "neon-border-subtle" : "border-primary/30"}
                data-testid="filter-status-live"
              >
                Live
              </Button>
              <Button
                variant={statusFilter === "upcoming" ? "default" : "outline"}
                size="sm"
                onClick={() => setStatusFilter("upcoming")}
                className={statusFilter === "upcoming" ? "neon-border-subtle" : "border-primary/30"}
                data-testid="filter-status-upcoming"
              >
                Upcoming
              </Button>
            </div>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {sports.map((sport) => (
              <Button
                key={sport}
                variant={selectedSport === sport ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedSport(sport)}
                className={`capitalize shrink-0 ${
                  selectedSport === sport ? "neon-border-subtle" : "border-primary/30"
                }`}
                data-testid={`filter-sport-${sport}`}
              >
                {sport}
              </Button>
            ))}
          </div>

          {isLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-80 rounded-lg" />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <Filter className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No events match your filters.</p>
              <Button
                variant="link"
                className="text-primary mt-2"
                onClick={() => {
                  setSelectedSport("all");
                  setStatusFilter("all");
                  setSearchQuery("");
                }}
              >
                Clear all filters
              </Button>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEvents.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  onPlaceBet={handlePlaceBet}
                />
              ))}
            </div>
          )}
        </div>
      </main>

      <div className="hidden lg:block fixed right-4 top-20 w-80 z-30">
        <BettingSlip
          selections={betSelections}
          onRemove={handleRemoveBet}
          onUpdateAmount={handleUpdateAmount}
          onClearAll={handleClearAll}
          onPlaceBets={handlePlaceBets}
          isPlacing={placeBetsMutation.isPending}
        />
      </div>

      {betSelections.length > 0 && (
        <div className="lg:hidden fixed bottom-4 right-4 z-40">
          <Button
            size="lg"
            className="rounded-full h-14 w-14 neon-border-subtle shadow-lg"
            data-testid="button-mobile-slip-events"
          >
            <span className="font-mono text-lg">{betSelections.length}</span>
          </Button>
        </div>
      )}
    </div>
  );
}
