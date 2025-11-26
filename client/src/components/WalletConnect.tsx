import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Wallet, ArrowRight, Shield, AlertCircle, CheckCircle, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { formatWalletAddress, formatCrypto } from "@/lib/authUtils";
import { useAuth } from "@/hooks/useAuth";

interface WalletConnectProps {
  isOpen: boolean;
  onClose: () => void;
  onConnect: (address: string) => void;
  isConnecting: boolean;
}

export function WalletConnect({
  isOpen,
  onClose,
  onConnect,
  isConnecting,
}: WalletConnectProps) {
  const [manualAddress, setManualAddress] = useState("");
  const { toast } = useToast();

  const handleMetaMaskConnect = async () => {
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: "eth_requestAccounts",
        });
        if (accounts[0]) {
          onConnect(accounts[0]);
        }
      } catch (error) {
        toast({
          title: "Connection Failed",
          description: "Failed to connect to MetaMask. Please try again.",
          variant: "destructive",
        });
      }
    } else {
      toast({
        title: "MetaMask Not Found",
        description: "Please install MetaMask to connect your wallet.",
        variant: "destructive",
      });
    }
  };

  const handleManualConnect = () => {
    if (manualAddress.startsWith("0x") && manualAddress.length === 42) {
      onConnect(manualAddress);
    } else {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid Ethereum address.",
        variant: "destructive",
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-card border-primary/30" data-testid="dialog-wallet-connect">
        <DialogHeader>
          <DialogTitle className="font-display text-xl uppercase tracking-wider text-primary neon-text-subtle flex items-center gap-2">
            <Wallet className="h-5 w-5" />
            Connect Wallet
          </DialogTitle>
          <DialogDescription>
            Connect your crypto wallet to deposit funds and place bets
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <Button
            variant="outline"
            className="w-full h-14 justify-between border-primary/30 hover:border-primary hover:neon-border-subtle"
            onClick={handleMetaMaskConnect}
            disabled={isConnecting}
            data-testid="button-connect-metamask"
          >
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-orange-500/20 flex items-center justify-center">
                <span className="text-lg">🦊</span>
              </div>
              <span className="font-medium">MetaMask</span>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Button>

          <Button
            variant="outline"
            className="w-full h-14 justify-between border-primary/30 hover:border-primary hover:neon-border-subtle"
            disabled={isConnecting}
            data-testid="button-connect-walletconnect"
          >
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
                <span className="text-lg">🔗</span>
              </div>
              <span className="font-medium">WalletConnect</span>
            </div>
            <ArrowRight className="h-4 w-4 text-muted-foreground" />
          </Button>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t border-primary/20" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Or enter manually</span>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="wallet-address" className="text-sm">
              Wallet Address
            </Label>
            <div className="flex gap-2">
              <Input
                id="wallet-address"
                placeholder="0x..."
                value={manualAddress}
                onChange={(e) => setManualAddress(e.target.value)}
                className="retro-input font-mono text-sm"
                data-testid="input-wallet-address"
              />
              <Button
                onClick={handleManualConnect}
                disabled={isConnecting || !manualAddress}
                data-testid="button-connect-manual"
              >
                Connect
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 p-3 rounded-lg bg-background border border-primary/20">
          <Shield className="h-4 w-4 text-primary shrink-0" />
          <p className="text-xs text-muted-foreground">
            Your wallet connection is secure. We never store your private keys.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

interface WalletInfoProps {
  address: string | null | undefined;
  balance: string | null | undefined;
  onDisconnect: () => void;
  onDeposit: () => void;
  onWithdraw: () => void;
}

export function WalletInfo({
  address,
  balance,
  onDisconnect,
  onDeposit,
  onWithdraw,
}: WalletInfoProps) {
  const { toast } = useToast();

  const copyAddress = () => {
    if (address) {
      navigator.clipboard.writeText(address);
      toast({
        title: "Copied",
        description: "Wallet address copied to clipboard",
      });
    }
  };

  if (!address) {
    return null;
  }

  return (
    <Card className="retro-card" data-testid="card-wallet-info">
      <CardContent className="p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-primary/20">
              <Wallet className="h-5 w-5 text-primary" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Connected Wallet</p>
              <div className="flex items-center gap-2">
                <code className="font-mono text-sm text-foreground">
                  {formatWalletAddress(address)}
                </code>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6"
                  onClick={copyAddress}
                  data-testid="button-copy-address"
                >
                  <Copy className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
          <Badge variant="secondary" className="bg-green-500/20 text-green-400 border-green-500/30">
            <CheckCircle className="mr-1 h-3 w-3" />
            Connected
          </Badge>
        </div>

        <div className="p-4 rounded-lg bg-background border border-primary/20">
          <p className="text-xs text-muted-foreground mb-1">Balance</p>
          <p className="font-mono text-2xl font-bold text-primary neon-text">
            {formatCrypto(balance)} <span className="text-base">ETH</span>
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="border-primary/30"
            onClick={onDeposit}
            data-testid="button-deposit"
          >
            Deposit
          </Button>
          <Button
            variant="outline"
            className="border-primary/30"
            onClick={onWithdraw}
            data-testid="button-withdraw"
          >
            Withdraw
          </Button>
        </div>

        <Button
          variant="ghost"
          className="w-full text-muted-foreground"
          onClick={onDisconnect}
          data-testid="button-disconnect"
        >
          Disconnect Wallet
        </Button>
      </CardContent>
    </Card>
  );
}
