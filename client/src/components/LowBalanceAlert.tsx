import { Link } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertCircle, Coins, ArrowRight, Video, Gift } from "lucide-react";
import { formatCrypto } from "@/lib/authUtils";

interface LowBalanceAlertProps {
  balance: string | number;
  threshold?: number;
}

export function LowBalanceAlert({ balance, threshold = 0.01 }: LowBalanceAlertProps) {
  const numBalance = typeof balance === "string" ? parseFloat(balance) : balance;
  
  if (numBalance >= threshold) {
    return null;
  }

  return (
    <Card className="border-2 border-yellow-500/50 bg-yellow-500/5 glow-pulse" data-testid="low-balance-alert">
      <CardContent className="p-4">
        <div className="flex flex-col md:flex-row items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-full bg-yellow-500/20">
              <AlertCircle className="h-5 w-5 text-yellow-400" />
            </div>
            <div>
              <p className="text-sm font-medium text-yellow-400">Low Balance</p>
              <p className="text-xs text-muted-foreground">
                Your balance is {formatCrypto(balance)} ETH
              </p>
            </div>
          </div>

          <div className="flex-1" />

          <div className="flex items-center gap-2">
            <Link href="/earn">
              <Button 
                variant="outline" 
                className="border-yellow-500/50 text-yellow-400 hover:bg-yellow-500/10"
                data-testid="button-earn-crypto-alert"
              >
                <Coins className="mr-2 h-4 w-4" />
                Earn Crypto
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <Link href="/earn" className="block">
            <div className="p-3 rounded-lg bg-background/50 border border-yellow-500/20 hover:border-yellow-500/40 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-1">
                <Video className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-foreground">Watch Ads</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Earn 0.001 ETH per video
              </p>
            </div>
          </Link>
          <Link href="/earn" className="block">
            <div className="p-3 rounded-lg bg-background/50 border border-yellow-500/20 hover:border-yellow-500/40 transition-colors cursor-pointer">
              <div className="flex items-center gap-2 mb-1">
                <Gift className="h-4 w-4 text-primary" />
                <span className="text-xs font-medium text-foreground">Complete Tasks</span>
              </div>
              <p className="text-xs text-muted-foreground">
                Earn up to 0.1 ETH per task
              </p>
            </div>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
