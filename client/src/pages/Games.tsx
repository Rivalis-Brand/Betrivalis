import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Dices, Zap, TrendingUp, Plus } from "lucide-react";
import { BlackjackGame } from "@/components/BlackjackGame";

type GameType = "blackjack" | "mines" | "dragontower" | null;

export default function Games() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedGame, setSelectedGame] = useState<GameType>(null);
  const [betAmount, setBetAmount] = useState("0.001");
  const [gameResult, setGameResult] = useState<{
    result: "win" | "loss";
    multiplier: number;
    winAmount: number;
  } | null>(null);
  const [blackjackGameStarted, setBlackjackGameStarted] = useState(false);

  const gameMultipliers: Record<GameType, number> = {
    blackjack: 1.5,
    mines: 2,
    dragontower: 3,
  };

  const playGameMutation = useMutation({
    mutationFn: async ({
      gameType,
      isWin,
      multiplier,
    }: {
      gameType: GameType;
      isWin: boolean;
      multiplier: number;
    }) => {
      const response = await apiRequest("/api/games/play", {
        method: "POST",
        body: {
          gameType,
          betAmount,
          multiplier: isWin ? multiplier : 0,
          result: isWin ? "win" : "loss",
        },
      });
      return { response, isWin, multiplier };
    },
    onSuccess: ({ isWin, multiplier }) => {
      const winAmount = parseFloat(betAmount) * multiplier;
      setGameResult({
        result: isWin ? "win" : "loss",
        multiplier: isWin ? multiplier : 0,
        winAmount: isWin ? winAmount : 0,
      });

      toast({
        title: isWin ? "You Won!" : "You Lost",
        description: isWin
          ? `+${winAmount.toFixed(4)} ETH`
          : `-${parseFloat(betAmount).toFixed(4)} ETH`,
        variant: isWin ? "default" : "destructive",
      });

      // Refresh user data
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setBlackjackGameStarted(false);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to play game",
        variant: "destructive",
      });
    },
  });

  const playGame = (gameType: GameType) => {
    if (!user || parseFloat(betAmount) > parseFloat(user.balance || "0")) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough balance to place this bet.",
        variant: "destructive",
      });
      return;
    }

    if (gameType === "blackjack") {
      setBlackjackGameStarted(true);
    } else {
      const isWin = Math.random() > 0.45;
      const multiplier = gameMultipliers[gameType];
      playGameMutation.mutate({ gameType, isWin, multiplier });
    }
  };

  const handleBlackjackGameEnd = (result: { win: boolean; multiplier: number }) => {
    playGameMutation.mutate({
      gameType: "blackjack",
      isWin: result.win,
      multiplier: result.multiplier,
    });
  };

  const resetGame = () => {
    setSelectedGame(null);
    setGameResult(null);
    setBetAmount("0.001");
  };

  if (!selectedGame) {
    return (
      <div className="min-h-screen bg-background grid-pattern">
        <Header />
        <main className="container mx-auto px-4 py-6">
          <div className="mb-8">
            <h1 className="font-display text-4xl font-bold uppercase tracking-wider text-primary neon-text mb-2">
              House Games
            </h1>
            <p className="text-muted-foreground">
              Play our house games and test your luck. Win big multipliers!
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Blackjack */}
            <Card
              className="retro-card cursor-pointer hover:border-primary transition-colors"
              onClick={() => setSelectedGame("blackjack")}
              data-testid="card-blackjack"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg uppercase tracking-wide">
                    Blackjack
                  </CardTitle>
                  <Dices className="h-6 w-6 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Classic card game. Beat the dealer to win 1.5x your bet.
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">1.5x Multiplier</Badge>
                  <span className="text-xs text-primary">Click to play</span>
                </div>
              </CardContent>
            </Card>

            {/* Mines */}
            <Card
              className="retro-card cursor-pointer hover:border-primary transition-colors"
              onClick={() => setSelectedGame("mines")}
              data-testid="card-mines"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg uppercase tracking-wide">
                    Mines
                  </CardTitle>
                  <Zap className="h-6 w-6 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Click safe tiles and avoid mines. Up to 2x your bet.
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">2x Multiplier</Badge>
                  <span className="text-xs text-primary">Click to play</span>
                </div>
              </CardContent>
            </Card>

            {/* Dragon Tower */}
            <Card
              className="retro-card cursor-pointer hover:border-primary transition-colors"
              onClick={() => setSelectedGame("dragontower")}
              data-testid="card-dragontower"
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="font-display text-lg uppercase tracking-wide">
                    Dragon Tower
                  </CardTitle>
                  <TrendingUp className="h-6 w-6 text-primary" />
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Climb the tower. Each level increases your multiplier. 3x max.
                </p>
                <div className="flex items-center justify-between">
                  <Badge variant="secondary">Up to 3x</Badge>
                  <span className="text-xs text-primary">Click to play</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="h-screen bg-background grid-pattern flex flex-col overflow-hidden">
      <Header />
      <main className="flex-1 container mx-auto px-3 py-2 sm:px-4 sm:py-3 overflow-hidden">
        <div className="max-w-2xl mx-auto h-full flex flex-col">
          <Button
            variant="outline"
            onClick={resetGame}
            className="mb-2 sm:mb-3 h-8"
            size="sm"
            data-testid="button-back"
          >
            ← Back
          </Button>

          <Card className="retro-card flex-1 flex flex-col overflow-hidden" data-testid="card-game-board">
            <CardHeader className="py-3 px-4 sm:py-4 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <CardTitle className="font-display text-xl sm:text-2xl uppercase tracking-wider text-primary truncate">
                  {selectedGame === "blackjack"
                    ? "Blackjack"
                    : selectedGame === "mines"
                      ? "Mines"
                      : "Dragon Tower"}
                </CardTitle>
                <Badge variant="secondary" className="shrink-0 text-xs" data-testid="badge-balance">
                  {parseFloat(user?.balance || "0").toFixed(2)} ETH
                </Badge>
              </div>
            </CardHeader>

            <CardContent className="flex-1 overflow-y-auto px-3 py-2 sm:px-4 sm:py-3 space-y-2 sm:space-y-3">
              {selectedGame === "blackjack" && blackjackGameStarted ? (
                <div className="w-full">
                  <BlackjackGame
                    betAmount={betAmount}
                    onGameEnd={handleBlackjackGameEnd}
                    onPlayGameSubmit={() => {}}
                    isProcessing={playGameMutation.isPending}
                  />
                </div>
              ) : !gameResult ? (
                <>
                  <div className="p-2 sm:p-3 rounded-lg border border-primary/20 bg-background/50 min-h-16 flex items-center justify-center">
                    <div className="text-center">
                      {playGameMutation.isPending ? (
                        <div className="space-y-1">
                          <div className="h-8 w-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto" />
                          <p className="text-primary font-display text-xs uppercase tracking-wide">
                            Playing...
                          </p>
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-xs sm:text-sm">
                          Set your bet and click Play
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <Label htmlFor="bet" className="text-xs">
                      Bet (ETH)
                    </Label>
                    <div className="flex gap-1">
                      <Input
                        id="bet"
                        type="number"
                        step="0.001"
                        min="0.001"
                        value={betAmount}
                        onChange={(e) => setBetAmount(e.target.value)}
                        className="retro-input text-xs h-8"
                        disabled={playGameMutation.isPending}
                        data-testid="input-bet-amount"
                      />
                      <Button
                        onClick={() => setBetAmount((prev) => (parseFloat(prev) * 2).toFixed(3))}
                        disabled={playGameMutation.isPending}
                        variant="outline"
                        className="border-primary/30 text-xs"
                        size="sm"
                        title="Double bet"
                      >
                        2x
                      </Button>
                      <Button
                        onClick={() => setBetAmount((prev) => (parseFloat(prev) + 0.001).toFixed(3))}
                        disabled={playGameMutation.isPending}
                        variant="outline"
                        className="border-primary/30"
                        size="sm"
                        title="Add 0.001"
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Bal: {parseFloat(user?.balance || "0").toFixed(2)} ETH
                    </p>
                  </div>

                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-display uppercase text-xs sm:text-sm h-8"
                    onClick={() => playGame(selectedGame)}
                    disabled={playGameMutation.isPending || parseFloat(betAmount) <= 0}
                    size="sm"
                    data-testid="button-play-game"
                  >
                    {playGameMutation.isPending ? "Playing..." : "Play"}
                  </Button>
                </>
              ) : (
                <>
                  <div
                    className={`p-3 rounded-lg border-2 text-center ${
                      gameResult.result === "win"
                        ? "border-primary/50 bg-primary/10"
                        : "border-destructive/50 bg-destructive/10"
                    }`}
                    data-testid="div-game-result"
                  >
                    <p className="text-xs text-muted-foreground mb-1">Result</p>
                    <p
                      className={`font-display text-2xl sm:text-3xl uppercase tracking-wider font-bold ${
                        gameResult.result === "win"
                          ? "text-primary"
                          : "text-destructive"
                      }`}
                    >
                      {gameResult.result === "win" ? "WIN!" : "LOSS"}
                    </p>
                    {gameResult.result === "win" && (
                      <>
                        <p className="text-xs text-muted-foreground mt-1">Multiplier</p>
                        <p className="font-display text-2xl text-primary">
                          {gameResult.multiplier}x
                        </p>
                        <p className="text-sm text-muted-foreground mt-4">You Won</p>
                        <p className="font-mono text-lg text-primary">
                          +{gameResult.winAmount.toFixed(4)} ETH
                        </p>
                      </>
                    )}
                  </div>

                  <Button
                    className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-display uppercase"
                    onClick={() => setGameResult(null)}
                    data-testid="button-play-again"
                  >
                    Play Again
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
