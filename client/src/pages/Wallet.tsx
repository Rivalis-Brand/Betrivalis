import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { WalletConnect, WalletInfo } from "@/components/WalletConnect";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError, formatCrypto, formatWalletAddress } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Wallet, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Clock, 
  CheckCircle, 
  XCircle,
  Copy 
} from "lucide-react";
import type { Transaction } from "@shared/schema";

export default function WalletPage() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [showConnectModal, setShowConnectModal] = useState(false);
  const [showDepositModal, setShowDepositModal] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [depositAmount, setDepositAmount] = useState("");
  const [withdrawAmount, setWithdrawAmount] = useState("");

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

  const { data: transactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
    enabled: isAuthenticated,
  });

  const connectWalletMutation = useMutation({
    mutationFn: async (address: string) => {
      return apiRequest("POST", "/api/wallet/connect", { address });
    },
    onSuccess: () => {
      toast({
        title: "Wallet Connected",
        description: "Your wallet has been connected successfully.",
      });
      setShowConnectModal(false);
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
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
        description: "Failed to connect wallet. Please try again.",
        variant: "destructive",
      });
    },
  });

  const depositMutation = useMutation({
    mutationFn: async (amount: string) => {
      return apiRequest("POST", "/api/wallet/deposit", { amount });
    },
    onSuccess: () => {
      toast({
        title: "Deposit Initiated",
        description: "Your deposit is being processed.",
      });
      setShowDepositModal(false);
      setDepositAmount("");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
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
        description: "Failed to process deposit. Please try again.",
        variant: "destructive",
      });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: async (amount: string) => {
      return apiRequest("POST", "/api/wallet/withdraw", { amount });
    },
    onSuccess: () => {
      toast({
        title: "Withdrawal Initiated",
        description: "Your withdrawal is being processed.",
      });
      setShowWithdrawModal(false);
      setWithdrawAmount("");
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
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
        description: "Failed to process withdrawal. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleConnect = (address: string) => {
    connectWalletMutation.mutate(address);
  };

  const handleDeposit = () => {
    if (!depositAmount || parseFloat(depositAmount) <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }
    depositMutation.mutate(depositAmount);
  };

  const handleWithdraw = () => {
    const amount = parseFloat(withdrawAmount);
    const balance = parseFloat(user?.balance || "0");
    
    if (!withdrawAmount || amount <= 0) {
      toast({
        title: "Invalid Amount",
        description: "Please enter a valid amount.",
        variant: "destructive",
      });
      return;
    }
    
    if (amount > balance) {
      toast({
        title: "Insufficient Balance",
        description: "You don't have enough balance for this withdrawal.",
        variant: "destructive",
      });
      return;
    }
    
    withdrawMutation.mutate(withdrawAmount);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDownLeft className="h-4 w-4 text-green-400" />;
      case "withdrawal":
        return <ArrowUpRight className="h-4 w-4 text-red-400" />;
      case "payout":
        return <ArrowDownLeft className="h-4 w-4 text-green-400" />;
      case "wager":
        return <ArrowUpRight className="h-4 w-4 text-yellow-400" />;
      default:
        return <ArrowDownLeft className="h-4 w-4 text-primary" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "completed":
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30"><CheckCircle className="mr-1 h-3 w-3" />Completed</Badge>;
      case "pending":
        return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30"><Clock className="mr-1 h-3 w-3" />Pending</Badge>;
      case "failed":
        return <Badge className="bg-red-500/20 text-red-400 border-red-500/30"><XCircle className="mr-1 h-3 w-3" />Failed</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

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

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-bold uppercase tracking-wider text-primary neon-text-subtle">
              Wallet
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Manage your crypto funds
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {user?.walletAddress ? (
              <WalletInfo
                address={user.walletAddress}
                balance={user.balance}
                onDisconnect={() => {}}
                onDeposit={() => setShowDepositModal(true)}
                onWithdraw={() => setShowWithdrawModal(true)}
              />
            ) : (
              <Card className="retro-card" data-testid="card-connect-wallet">
                <CardContent className="p-6 text-center">
                  <div className="inline-flex p-4 rounded-full bg-primary/20 mb-4">
                    <Wallet className="h-8 w-8 text-primary" />
                  </div>
                  <h3 className="font-display text-lg uppercase tracking-wide mb-2">
                    Connect Your Wallet
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Link your crypto wallet to deposit funds and place bets
                  </p>
                  <Button
                    className="neon-border-subtle"
                    onClick={() => setShowConnectModal(true)}
                    data-testid="button-connect-wallet"
                  >
                    Connect Wallet
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card className="retro-card" data-testid="card-balance-overview">
              <CardHeader>
                <CardTitle className="font-display text-lg uppercase tracking-wider">
                  Balance Overview
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 rounded-lg bg-background border border-primary/20">
                  <p className="text-xs text-muted-foreground">Available Balance</p>
                  <p className="font-mono text-3xl font-bold text-primary neon-text">
                    {formatCrypto(user?.balance)} ETH
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <Button
                    className="neon-border-subtle"
                    onClick={() => setShowDepositModal(true)}
                    disabled={!user?.walletAddress}
                    data-testid="button-deposit-main"
                  >
                    <ArrowDownLeft className="mr-2 h-4 w-4" />
                    Deposit
                  </Button>
                  <Button
                    variant="outline"
                    className="border-primary/30"
                    onClick={() => setShowWithdrawModal(true)}
                    disabled={!user?.walletAddress}
                    data-testid="button-withdraw-main"
                  >
                    <ArrowUpRight className="mr-2 h-4 w-4" />
                    Withdraw
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card className="retro-card" data-testid="card-transactions">
            <CardHeader>
              <CardTitle className="font-display text-lg uppercase tracking-wider">
                Transaction History
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[400px]">
                {transactions.length === 0 ? (
                  <div className="text-center py-12">
                    <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-sm text-muted-foreground">No transactions yet</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div
                        key={tx.id}
                        className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20"
                        data-testid={`transaction-${tx.id}`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="p-2 rounded-lg bg-card">
                            {getTransactionIcon(tx.type)}
                          </div>
                          <div>
                            <p className="text-sm font-medium capitalize">{tx.type}</p>
                            <p className="text-xs text-muted-foreground">
                              {tx.createdAt && new Date(tx.createdAt).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-mono font-semibold ${
                            tx.type === "deposit" || tx.type === "payout" || tx.type.includes("reward")
                              ? "text-green-400" 
                              : "text-foreground"
                          }`}>
                            {tx.type === "deposit" || tx.type === "payout" || tx.type.includes("reward") ? "+" : "-"}
                            {formatCrypto(tx.amount)} ETH
                          </p>
                          {getStatusBadge(tx.status || "pending")}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </div>
      </main>

      <WalletConnect
        isOpen={showConnectModal}
        onClose={() => setShowConnectModal(false)}
        onConnect={handleConnect}
        isConnecting={connectWalletMutation.isPending}
      />

      <Dialog open={showDepositModal} onOpenChange={setShowDepositModal}>
        <DialogContent className="bg-card border-primary/30" data-testid="dialog-deposit">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-wider text-primary">
              Deposit ETH
            </DialogTitle>
            <DialogDescription>
              Enter the amount you want to deposit
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="deposit-amount">Amount (ETH)</Label>
            <Input
              id="deposit-amount"
              type="number"
              step="0.001"
              min="0"
              placeholder="0.00"
              value={depositAmount}
              onChange={(e) => setDepositAmount(e.target.value)}
              className="retro-input font-mono mt-2"
              data-testid="input-deposit-amount"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDepositModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleDeposit}
              disabled={depositMutation.isPending}
              className="neon-border-subtle"
              data-testid="button-confirm-deposit"
            >
              {depositMutation.isPending ? "Processing..." : "Deposit"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={showWithdrawModal} onOpenChange={setShowWithdrawModal}>
        <DialogContent className="bg-card border-primary/30" data-testid="dialog-withdraw">
          <DialogHeader>
            <DialogTitle className="font-display uppercase tracking-wider text-primary">
              Withdraw ETH
            </DialogTitle>
            <DialogDescription>
              Enter the amount you want to withdraw (Max: {formatCrypto(user?.balance)} ETH)
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="withdraw-amount">Amount (ETH)</Label>
            <Input
              id="withdraw-amount"
              type="number"
              step="0.001"
              min="0"
              max={user?.balance || "0"}
              placeholder="0.00"
              value={withdrawAmount}
              onChange={(e) => setWithdrawAmount(e.target.value)}
              className="retro-input font-mono mt-2"
              data-testid="input-withdraw-amount"
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowWithdrawModal(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleWithdraw}
              disabled={withdrawMutation.isPending}
              className="neon-border-subtle"
              data-testid="button-confirm-withdraw"
            >
              {withdrawMutation.isPending ? "Processing..." : "Withdraw"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
