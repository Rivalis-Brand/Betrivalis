import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Suit = "♠" | "♥" | "♦" | "♣";
type Rank = "A" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "9" | "10" | "J" | "Q" | "K";

interface PlayingCard {
  suit: Suit;
  rank: Rank;
}

interface BlackjackProps {
  betAmount: string;
  onGameEnd: (result: { win: boolean; multiplier: number }) => void;
  onPlayGameSubmit: (result: boolean, multiplier: number) => void;
  isProcessing: boolean;
}

const createDeck = (): PlayingCard[] => {
  const suits: Suit[] = ["♠", "♥", "♦", "♣"];
  const ranks: Rank[] = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
  const deck: PlayingCard[] = [];
  for (const suit of suits) {
    for (const rank of ranks) {
      deck.push({ suit, rank });
    }
  }
  return deck.sort(() => Math.random() - 0.5);
};

const getCardValue = (card: PlayingCard): number => {
  if (card.rank === "A") return 11;
  if (["J", "Q", "K"].includes(card.rank)) return 10;
  return parseInt(card.rank);
};

const getHandValue = (hand: PlayingCard[]): { value: number; aces: number } => {
  let value = 0;
  let aces = 0;
  
  for (const card of hand) {
    if (card.rank === "A") {
      aces++;
      value += 11;
    } else {
      value += getCardValue(card);
    }
  }
  
  while (value > 21 && aces > 0) {
    value -= 10;
    aces--;
  }
  
  return { value, aces };
};

const CardDisplay = ({ card, faceDown }: { card: PlayingCard; faceDown?: boolean }) => {
  return (
    <div
      className={`w-12 h-16 sm:w-16 sm:h-24 rounded border-2 flex items-center justify-center text-lg sm:text-2xl font-bold ${
        faceDown
          ? "bg-primary/20 border-primary text-primary"
          : "bg-card border-primary/50 text-primary"
      }`}
    >
      {!faceDown && (
        <div className="text-center">
          <div className="text-sm sm:text-base">{card.rank}</div>
          <div className="text-xs sm:text-lg">{card.suit}</div>
        </div>
      )}
      {faceDown && <div className="text-xs">CARD</div>}
    </div>
  );
};

export function BlackjackGame({
  betAmount,
  onGameEnd,
  onPlayGameSubmit,
  isProcessing,
}: BlackjackProps) {
  const [deck, setDeck] = useState<PlayingCard[]>(() => createDeck());
  const [playerHand, setPlayerHand] = useState<PlayingCard[]>([]);
  const [splitHand, setSplitHand] = useState<PlayingCard[]>([]);
  const [dealerHand, setDealerHand] = useState<PlayingCard[]>([]);
  const [gamePhase, setGamePhase] = useState<"setup" | "playing" | "dealer" | "end">("setup");
  const [result, setResult] = useState<string>("");
  const [canDoubleDown, setCanDoubleDown] = useState(false);
  const [activeHand, setActiveHand] = useState<"main" | "split">("main");
  const [splitActive, setSplitActive] = useState(false);

  // Initialize game
  useEffect(() => {
    if (gamePhase === "setup") {
      const newDeck = createDeck();
      const player = [newDeck.pop()!, newDeck.pop()!];
      const dealer = [newDeck.pop()!, newDeck.pop()!];
      
      setDeck(newDeck);
      setPlayerHand(player);
      setDealerHand(dealer);
      setGamePhase("playing");
      setCanDoubleDown(true);
      setResult("");
    }
  }, [gamePhase]);

  // Check for blackjack
  useEffect(() => {
    if (gamePhase === "playing" && playerHand.length === 2) {
      const { value } = getHandValue(playerHand);
      if (value === 21) {
        setResult("Blackjack! You Win!");
        setGamePhase("end");
        onGameEnd({ win: true, multiplier: 2.5 });
      }
    }
  }, [playerHand, gamePhase, onGameEnd]);

  const drawCard = (hand: PlayingCard[], target: "player" | "dealer"): PlayingCard[] => {
    if (deck.length === 0) return hand;
    const newDeck = [...deck];
    const card = newDeck.pop()!;
    setDeck(newDeck);
    const newHand = [...hand, card];
    
    if (target === "player") {
      setPlayerHand(newHand);
    } else {
      setDealerHand(newHand);
    }
    
    return newHand;
  };

  const handleHit = () => {
    if (activeHand === "split") {
      const newHand = drawCard(splitHand, "player");
      const { value } = getHandValue(newHand);
      if (value > 21) {
        setActiveHand("main");
        setSplitActive(false);
      }
    } else {
      const newHand = drawCard(playerHand, "player");
      const { value } = getHandValue(newHand);
      if (value > 21) {
        if (splitActive) {
          setActiveHand("split");
        } else {
          setResult("Bust! You Lose.");
          setGamePhase("end");
          onGameEnd({ win: false, multiplier: 0 });
        }
      }
    }
    setCanDoubleDown(false);
  };

  const handleDoubleDown = () => {
    if (canDoubleDown) {
      if (activeHand === "split") {
        const newHand = drawCard(splitHand, "player");
        const { value } = getHandValue(newHand);
        if (value > 21) {
          setActiveHand("main");
          setSplitActive(false);
        } else {
          setActiveHand("main");
          setSplitActive(false);
        }
      } else {
        const newHand = drawCard(playerHand, "player");
        const { value } = getHandValue(newHand);
        if (value > 21) {
          if (splitActive) {
            setActiveHand("split");
          } else {
            setResult("Bust! You Lose.");
            setGamePhase("end");
            onGameEnd({ win: false, multiplier: 0 });
          }
        } else if (splitActive) {
          setActiveHand("split");
        } else {
          setGamePhase("dealer");
        }
      }
      setCanDoubleDown(false);
    }
  };

  const handleStand = () => {
    if (splitActive) {
      setActiveHand("main");
      setSplitActive(false);
    } else {
      setGamePhase("dealer");
    }
  };

  const canSplit = playerHand.length === 2 && getCardValue(playerHand[0]) === getCardValue(playerHand[1]);

  const handleSplit = () => {
    if (canSplit && splitHand.length === 0) {
      const card = playerHand[1];
      setPlayerHand([playerHand[0]]);
      setSplitHand([card]);
      setSplitActive(true);
      setActiveHand("split");
      setCanDoubleDown(true);
    }
  };

  // Dealer logic
  useEffect(() => {
    if (gamePhase === "dealer") {
      setTimeout(() => {
        let dealerHand_ = [...dealerHand];
        let { value: dealerValue } = getHandValue(dealerHand_);
        
        while (dealerValue < 17) {
          dealerHand_ = drawCard(dealerHand_, "dealer");
          ({ value: dealerValue } = getHandValue(dealerHand_));
        }

        const { value: playerValue } = getHandValue(playerHand);
        const { value: splitValue } = splitHand.length > 0 ? getHandValue(splitHand) : { value: 0 };
        
        let gameResult = "";
        let playerWon = false;

        if (dealerValue > 21) {
          gameResult = "Dealer Bust! You Win!";
          playerWon = true;
        } else if (playerValue > 21 && splitValue > 21) {
          gameResult = "Both Bust! You Lose.";
          playerWon = false;
        } else if (playerValue > 21) {
          gameResult = splitValue > dealerValue && dealerValue <= 21 ? "Split Wins!" : "Dealer Wins.";
          playerWon = splitValue > dealerValue && dealerValue <= 21;
        } else if (splitValue > 21) {
          gameResult = playerValue > dealerValue ? "Main Hand Wins!" : "Dealer Wins.";
          playerWon = playerValue > dealerValue;
        } else if (playerValue > dealerValue) {
          gameResult = "You Win!";
          playerWon = true;
        } else if (playerValue === dealerValue) {
          gameResult = "Push! Draw.";
          playerWon = false;
        } else {
          gameResult = "Dealer Wins.";
          playerWon = false;
        }

        setResult(gameResult);
        setGamePhase("end");
        onGameEnd({ win: playerWon, multiplier: 1.5 });
      }, 500);
    }
  }, [gamePhase]);

  const playerValue = getHandValue(playerHand).value;
  const dealerShowValue = dealerHand.length > 0 ? getHandValue([dealerHand[0]]).value : 0;

  return (
    <div className="space-y-3 sm:space-y-4 w-full">
      {/* Blackjack Table */}
      <div className="blackjack-table p-3 sm:p-4 rounded-lg">
        {/* Dealer Hand */}
        <div className="mb-3 sm:mb-4">
          <p className="text-xs text-white/70 mb-2 uppercase font-display">Dealer</p>
          <div className="flex gap-2 sm:gap-4 items-center mb-1 sm:mb-2">
            {dealerHand.map((card, idx) => (
              <CardDisplay key={idx} card={card} faceDown={gamePhase === "playing" && idx === 1} />
            ))}
          </div>
          {gamePhase !== "playing" && (
            <p className="text-green-400 font-mono font-bold text-sm">Value: {getHandValue(dealerHand).value}</p>
          )}
          {gamePhase === "playing" && dealerHand.length > 0 && (
            <p className="text-green-400 font-mono font-bold text-sm">Showing: {dealerShowValue}</p>
          )}
        </div>

        {/* Player Hands */}
        <div className={`grid ${splitHand.length > 0 ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-1"} gap-2 sm:gap-3`}>
          <div className={`p-2 sm:p-3 rounded border-2 transition-all ${activeHand === "main" ? "border-green-400 bg-green-900/20" : "border-green-900 bg-green-950/40"}`}>
            <p className="text-xs text-white/70 mb-2 uppercase font-display">Your Hand</p>
            <div className="flex gap-2 sm:gap-4 items-center mb-1 sm:mb-2">
              {playerHand.map((card, idx) => (
                <CardDisplay key={idx} card={card} />
              ))}
            </div>
            <p className="text-green-400 font-mono font-bold text-sm">Value: {playerValue}</p>
          </div>

          {splitHand.length > 0 && (
            <div className={`p-2 sm:p-3 rounded border-2 transition-all ${activeHand === "split" ? "border-green-400 bg-green-900/20" : "border-green-900 bg-green-950/40"}`}>
              <p className="text-xs text-white/70 mb-2 uppercase font-display">Split Hand</p>
              <div className="flex gap-2 sm:gap-4 items-center mb-1 sm:mb-2">
                {splitHand.map((card, idx) => (
                  <CardDisplay key={idx} card={card} />
                ))}
              </div>
              <p className="text-green-400 font-mono font-bold text-sm">Value: {getHandValue(splitHand).value}</p>
            </div>
          )}
        </div>
      </div>

      {/* Game Result */}
      {result && (
        <div
          className={`p-3 sm:p-4 rounded-lg text-center border-2 ${
            result.includes("Lose") || result.includes("Bust") || result.includes("Dealer Wins")
              ? "border-destructive/50 bg-destructive/10"
              : "border-primary/50 bg-primary/10"
          }`}
        >
          <p className="font-display text-lg sm:text-xl uppercase tracking-wide text-primary">
            {result}
          </p>
        </div>
      )}

      {/* Actions */}
      {gamePhase === "playing" && (
        <div className={`grid gap-2 sm:gap-3 w-full ${canSplit && !splitActive ? "grid-cols-4" : "grid-cols-3"}`}>
          <Button
            onClick={handleHit}
            disabled={isProcessing}
            className="bg-primary hover:bg-primary/90 text-primary-foreground text-xs sm:text-sm"
            size="sm"
          >
            Hit
          </Button>
          <Button
            onClick={handleStand}
            disabled={isProcessing}
            variant="outline"
            className="border-primary/30 text-xs sm:text-sm"
            size="sm"
          >
            Stand
          </Button>
          {canSplit && !splitActive && (
            <Button
              onClick={handleSplit}
              disabled={isProcessing}
              variant="outline"
              className="border-primary/30 text-xs sm:text-sm"
              size="sm"
            >
              Split
            </Button>
          )}
          <Button
            onClick={handleDoubleDown}
            disabled={!canDoubleDown || isProcessing}
            variant="outline"
            className="border-primary/30 text-xs sm:text-sm"
            size="sm"
          >
            Double
          </Button>
        </div>
      )}

      {gamePhase === "end" && (
        <Button onClick={() => setGamePhase("setup")} className="w-full bg-primary text-sm sm:text-base" size="sm">
          Play Again
        </Button>
      )}
    </div>
  );
}
