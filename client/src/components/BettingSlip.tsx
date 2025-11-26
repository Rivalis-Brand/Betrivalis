import { useState } from "react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { X, Trash2, AlertCircle, Coins, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { formatOdds, formatCrypto, calculatePotentialPayout } from "@/lib/authUtils";
import type { SportsEvent } from "@shared/schema";

export interface BetSelection {
  id: string;
  event: SportsEvent;
  betType: string;
  selection: string;
  odds: number;
  amount: number;
}

interface BettingSlipProps {
  selections: BetSelection[];
  onRemove: (id: string) => void;
  onUpdateAmount: (id: string, amount: number) => void;
  onClearAll: () => void;
  onPlaceBets: () => void;
  isPlacing: boolean;
}

export function BettingSlip({
  selections,
  onRemove,
  onUpdateAmount,
  onClearAll,
  onPlaceBets,
  isPlacing,
}: BettingSlipProps) {
  const { user, isAuthenticated } = useAuth();
  const balance = parseFloat(user?.balance || "0");
  
  const totalStake = selections.reduce((sum, sel) => sum + sel.amount, 0);
  const totalPotentialPayout = selections.reduce(
    (sum, sel) => sum + calculatePotentialPayout(sel.amount, sel.odds),
    0
  );
  
  const insufficientFunds = totalStake > balance;
  const lowBalance = balance < 0.01;

  const getSelectionLabel = (sel: BetSelection) => {
    switch (sel.betType) {
      case "moneyline":
        return sel.selection === "home" 
          ? sel.event.homeTeam 
          : sel.selection === "away" 
            ? sel.event.awayTeam 
            : "Draw";
      case "spread":
        const spread = sel.selection === "home" ? sel.event.spreadHome : sel.event.spreadAway;
        const team = sel.selection === "home" ? sel.event.homeTeam : sel.event.awayTeam;
        return `${team} ${parseFloat(spread || "0") > 0 ? "+" : ""}${spread}`;
      case "over_under":
        return `${sel.selection === "over" ? "Over" : "Under"} ${sel.event.overUnder}`;
      default:
        return sel.selection;
    }
  };

  if (selections.length === 0) {
    return (
      <Card className="retro-card" data-testid="card-betting-slip-empty">
        <CardHeader>
          <CardTitle className="font-display text-lg uppercase tracking-wider text-primary neon-text-subtle">
            Betting Slip
          </CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center justify-center py-8 text-center">
          <Coins className="h-12 w-12 text-muted-foreground mb-4" />
          <p className="text-sm text-muted-foreground">
            No bets selected yet.
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Click on odds to add selections
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="retro-card" data-testid="card-betting-slip">
      <CardHeader className="flex flex-row items-center justify-between gap-2">
        <CardTitle className="font-display text-lg uppercase tracking-wider text-primary neon-text-subtle">
          Betting Slip
        </CardTitle>
        <Badge variant="secondary" className="font-mono">
          {selections.length} bet{selections.length !== 1 ? "s" : ""}
        </Badge>
      </CardHeader>

      <CardContent className="p-0">
        <ScrollArea className="max-h-[300px]">
          <div className="space-y-3 p-4">
            {selections.map((sel) => (
              <div
                key={sel.id}
                className="relative rounded-lg border border-primary/30 bg-background p-3"
                data-testid={`bet-selection-${sel.id}`}
              >
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute right-1 top-1 h-6 w-6"
                  onClick={() => onRemove(sel.id)}
                  data-testid={`button-remove-bet-${sel.id}`}
                >
                  <X className="h-3 w-3" />
                </Button>

                <div className="pr-6">
                  <p className="text-xs text-muted-foreground font-sans uppercase">
                    {sel.event.awayTeam} @ {sel.event.homeTeam}
                  </p>
                  <p className="text-sm font-medium text-foreground mt-1">
                    {getSelectionLabel(sel)}
                  </p>
                  <p className={`font-mono text-sm font-bold ${sel.odds >= 2 ? "odds-positive" : "odds-negative"}`}>
                    {formatOdds(sel.odds)}
                  </p>
                </div>

                <div className="mt-3 flex items-center gap-2">
                  <Input
                    type="number"
                    step="0.001"
                    min="0"
                    placeholder="0.00"
                    value={sel.amount || ""}
                    onChange={(e) => onUpdateAmount(sel.id, parseFloat(e.target.value) || 0)}
                    className="retro-input font-mono text-sm h-9"
                    data-testid={`input-bet-amount-${sel.id}`}
                  />
                  <span className="text-xs text-muted-foreground whitespace-nowrap">ETH</span>
                </div>

                {sel.amount > 0 && (
                  <div className="mt-2 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Potential Payout:</span>
                    <span className="font-mono text-primary font-semibold">
                      {formatCrypto(calculatePotentialPayout(sel.amount, sel.odds))} ETH
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>

      <CardFooter className="flex flex-col gap-3 border-t border-primary/20 pt-4">
        <div className="w-full space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Total Stake:</span>
            <span className="font-mono font-semibold text-foreground">
              {formatCrypto(totalStake)} ETH
            </span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Potential Payout:</span>
            <span className="font-mono font-bold text-primary neon-text-subtle">
              {formatCrypto(totalPotentialPayout)} ETH
            </span>
          </div>
          {isAuthenticated && (
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">Balance:</span>
              <span className={`font-mono ${insufficientFunds ? "text-destructive" : "text-muted-foreground"}`}>
                {formatCrypto(balance)} ETH
              </span>
            </div>
          )}
        </div>

        {insufficientFunds && isAuthenticated && (
          <div className="flex items-center gap-2 w-full p-2 rounded-md bg-destructive/10 border border-destructive/30">
            <AlertCircle className="h-4 w-4 text-destructive shrink-0" />
            <p className="text-xs text-destructive">Insufficient balance</p>
          </div>
        )}

        {lowBalance && isAuthenticated && (
          <Link href="/earn" className="w-full">
            <Button 
              variant="outline" 
              className="w-full border-primary/50 text-primary glow-pulse"
              data-testid="button-earn-crypto"
            >
              <Coins className="mr-2 h-4 w-4" />
              Earn Crypto
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}

        <div className="flex w-full gap-2">
          <Button
            variant="outline"
            className="border-primary/30"
            onClick={onClearAll}
            data-testid="button-clear-bets"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
          {isAuthenticated ? (
            <Button
              className="flex-1 neon-border-subtle"
              onClick={onPlaceBets}
              disabled={isPlacing || insufficientFunds || totalStake === 0}
              data-testid="button-place-bets"
            >
              {isPlacing ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Placing...
                </span>
              ) : (
                <span className="font-display uppercase tracking-wide">Place Bets</span>
              )}
            </Button>
          ) : (
            <a href="/api/login" className="flex-1">
              <Button className="w-full neon-border-subtle" data-testid="button-login-to-bet">
                <span className="font-display uppercase tracking-wide">Login to Bet</span>
              </Button>
            </a>
          )}
        </div>
      </CardFooter>
    </Card>
  );
}
