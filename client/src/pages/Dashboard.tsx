import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { EventCard } from "@/components/EventCard";
import { BettingSlip, type BetSelection } from "@/components/BettingSlip";
import { GlobalChat } from "@/components/GlobalChat";
import { StatsDisplay } from "@/components/StatsDisplay";
import { LowBalanceAlert } from "@/components/LowBalanceAlert";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { SportsEvent } from "@shared/schema";

interface ChatMessage {
  id: string;
  userId: string;
  userName: string;
  userImage?: string;
  message: string;
  createdAt: string;
}

export default function Dashboard() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [chatOpen, setChatOpen] = useState(false);
  const [selectedSport, setSelectedSport] = useState<string>("all");
  const [betSelections, setBetSelections] = useState<BetSelection[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [onlineCount, setOnlineCount] = useState(0);
  const [ws, setWs] = useState<WebSocket | null>(null);

  const { data: events = [], isLoading: eventsLoading } = useQuery<SportsEvent[]>({
    queryKey: ["/api/events"],
  });

  const { data: stats } = useQuery<{
    activeWagers: number;
    totalPool: string;
    winnersToday: number;
    liveEvents: number;
  }>({
    queryKey: ["/api/stats"],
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
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to place bets. Please try again.",
        variant: "destructive",
      });
    },
  });

  useEffect(() => {
    if (!isAuthenticated || !user) return;

    const wsBase = import.meta.env.VITE_WS_URL || `${window.location.protocol === "https:" ? "wss:" : "ws:"}//${window.location.host}`;
    const wsUrl = `${wsBase}/ws`;
    const socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      console.log("WebSocket connected");
      socket.send(JSON.stringify({
        type: "auth",
        userId: user.id,
        userName: user.firstName || user.email || "Anonymous",
        userImage: user.profileImageUrl,
      }));
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === "chat") {
          setChatMessages((prev) => [...prev.slice(-99), data.message]);
        } else if (data.type === "online_count") {
          setOnlineCount(data.count);
        } else if (data.type === "chat_history") {
          setChatMessages(data.messages);
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    };

    socket.onclose = () => {
      console.log("WebSocket disconnected");
    };

    setWs(socket);

    return () => {
      socket.close();
    };
  }, [isAuthenticated, user]);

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

  const handleSendMessage = (message: string) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: "chat", message }));
    }
  };

  const filteredEvents = selectedSport === "all"
    ? events
    : events.filter((e) => e.sport.toLowerCase() === selectedSport.toLowerCase());

  const sports = ["all", ...new Set(events.map((e) => e.sport))];

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <Header onToggleChat={() => setChatOpen(!chatOpen)} chatOpen={chatOpen} />

      <main className="container mx-auto px-4 py-6 lg:pr-[22rem]">
        <div className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider text-primary neon-text-subtle">
                Live Events
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Place your bets on upcoming and live games
              </p>
            </div>
            {isAuthenticated && (
              <Badge variant="secondary" className="self-start">
                Welcome back, {user?.firstName || "Player"}!
              </Badge>
            )}
          </div>

          {isAuthenticated && user && (
            <LowBalanceAlert balance={user.balance || "0"} />
          )}

          {stats && (
            <StatsDisplay
              activeWagers={stats.activeWagers}
              totalPool={stats.totalPool}
              winnersToday={stats.winnersToday}
              liveEvents={stats.liveEvents}
            />
          )}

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

          {eventsLoading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <Skeleton key={i} className="h-80 rounded-lg" />
              ))}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No events available for this sport.</p>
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
            onClick={() => {}}
            data-testid="button-mobile-slip"
          >
            <span className="font-mono text-lg">{betSelections.length}</span>
          </Button>
        </div>
      )}

      <GlobalChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        messages={chatMessages}
        onSendMessage={handleSendMessage}
        onlineCount={onlineCount}
      />
    </div>
  );
}
