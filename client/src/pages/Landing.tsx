import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { 
  Wallet, 
  Trophy, 
  Coins, 
  Zap, 
  Shield, 
  Users, 
  ArrowRight,
  TrendingUp,
  Gift,
  X
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Landing() {
  const { toast } = useToast();
  const [showWalletModal, setShowWalletModal] = useState(false);
  const [walletAddress, setWalletAddress] = useState("");
  const [isConnecting, setIsConnecting] = useState(false);

  const loginWithWallet = async (address: string) => {
    try {
      const response = await fetch("/api/wallet/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ walletAddress: address }),
        credentials: "include",
      });

      if (response.ok) {
        window.location.href = "/";
      } else {
        toast({
          title: "Login Failed",
          description: "Failed to authenticate with wallet.",
          variant: "destructive",
        });
        setIsConnecting(false);
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Connection error. Please try again.",
        variant: "destructive",
      });
      setIsConnecting(false);
    }
  };

  const handleMetaMaskConnect = async () => {
    setIsConnecting(true);
    if (typeof window !== "undefined" && (window as any).ethereum) {
      try {
        const accounts = await (window as any).ethereum.request({
          method: "eth_requestAccounts",
        });
        if (accounts[0]) {
          await loginWithWallet(accounts[0]);
        }
      } catch (error) {
        toast({
          title: "Connection Failed",
          description: "Failed to connect MetaMask. Please try again.",
          variant: "destructive",
        });
        setIsConnecting(false);
      }
    } else {
      toast({
        title: "MetaMask Not Found",
        description: "Please install MetaMask to connect your wallet.",
        variant: "destructive",
      });
      setIsConnecting(false);
    }
  };

  const handleManualWalletConnect = async () => {
    if (walletAddress.startsWith("0x") && walletAddress.length === 42) {
      await loginWithWallet(walletAddress);
    } else {
      toast({
        title: "Invalid Address",
        description: "Please enter a valid Ethereum address (0x...).",
        variant: "destructive",
      });
    }
  };

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <header className="fixed top-0 left-0 right-0 z-50 border-b-2 border-primary/50 bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <span className="font-display text-2xl font-bold tracking-wider text-primary neon-text flicker">
            BET RIVALIS
          </span>
          <button 
            onClick={() => setShowWalletModal(true)}
            className="font-display text-sm uppercase tracking-wide px-4 py-2 rounded border border-primary bg-primary/10 hover:bg-primary/20 text-primary transition-colors"
            data-testid="button-connect-wallet"
          >
            <Wallet className="inline mr-2 h-4 w-4" />
            Connect
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      </header>

      {/* Wallet Connect Modal */}
      {showWalletModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <Card className="w-full max-w-md bg-card border-primary/50" data-testid="dialog-wallet-connect">
            <div className="flex items-center justify-between p-6 border-b border-primary/20">
              <h2 className="font-display text-xl uppercase tracking-wider text-primary">Connect Wallet</h2>
              <button 
                onClick={() => {
                  setShowWalletModal(false);
                  setWalletAddress("");
                }}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            
            <CardContent className="p-6 space-y-4">
              <Button
                className="w-full h-12 bg-primary/10 hover:bg-primary/20 border border-primary/50 text-primary"
                onClick={handleMetaMaskConnect}
                disabled={isConnecting}
                data-testid="button-connect-metamask"
              >
                {isConnecting ? (
                  <span className="flex items-center gap-2">
                    <div className="h-4 w-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                    Connecting...
                  </span>
                ) : (
                  <span className="flex items-center gap-2 font-medium">
                    <span>🦊</span>
                    MetaMask
                  </span>
                )}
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
                <label className="text-sm text-foreground">Wallet Address</label>
                <Input
                  placeholder="0x..."
                  value={walletAddress}
                  onChange={(e) => setWalletAddress(e.target.value)}
                  className="retro-input font-mono text-sm bg-background/50 border-primary/30"
                  data-testid="input-wallet-address"
                />
              </div>

              <Button
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-display uppercase"
                onClick={handleManualWalletConnect}
                disabled={isConnecting || !walletAddress}
                data-testid="button-connect-manual"
              >
                Connect
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      <main>
        <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-radial from-primary/5 via-transparent to-transparent" />
          
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-48 h-48 bg-primary/5 rounded-full blur-3xl animate-pulse delay-1000" />

          <div className="container mx-auto px-4 text-center relative z-10">
            <Badge variant="secondary" className="mb-6 animate-fade-in" data-testid="badge-beta">
              <Zap className="mr-1 h-3 w-3" />
              Now in Beta
            </Badge>

            <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold uppercase tracking-wider mb-6 animate-fade-in">
              <span className="text-primary neon-text flicker">BET RIVALIS</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-8 font-sans animate-fade-in">
              The ultimate crypto sports betting platform. Connect your wallet, 
              place wagers, and win big.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in">
              <button 
                onClick={() => setShowWalletModal(true)}
                className="font-display uppercase tracking-wide px-8 py-3 text-lg border border-primary bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors"
                data-testid="button-get-started"
              >
                <span className="flex items-center gap-2 justify-center">
                  Get Started
                  <ArrowRight className="h-5 w-5" />
                </span>
              </button>
              <Button 
                size="lg" 
                variant="outline" 
                className="border-primary/50 text-lg px-8"
                data-testid="button-learn-more"
              >
                <span className="font-display uppercase tracking-wide">Learn More</span>
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto animate-fade-in">
              {[
                { label: "Active Users", value: "10K+", icon: Users },
                { label: "Total Volume", value: "500 ETH", icon: TrendingUp },
                { label: "Events Daily", value: "100+", icon: Trophy },
                { label: "Win Rate", value: "48%", icon: Coins },
              ].map((stat, index) => (
                <div 
                  key={stat.label}
                  className="p-4 rounded-lg border border-primary/20 bg-card/50"
                  data-testid={`stat-${index}`}
                >
                  <stat.icon className="h-5 w-5 text-primary mx-auto mb-2" />
                  <p className="font-mono text-xl font-bold text-primary">{stat.value}</p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <div className="w-6 h-10 rounded-full border-2 border-primary/50 flex items-start justify-center p-2">
              <div className="w-1 h-2 bg-primary rounded-full animate-pulse" />
            </div>
          </div>
        </section>

        <section className="py-24 border-t border-primary/20" data-testid="section-features">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-wider text-center mb-4">
              <span className="text-primary neon-text-subtle">Why Choose Bet Rivalis</span>
            </h2>
            <p className="text-muted-foreground text-center max-w-xl mx-auto mb-16">
              Experience the future of sports betting with cryptocurrency
            </p>

            <div className="grid md:grid-cols-3 gap-8">
              {[
                {
                  icon: Shield,
                  title: "Secure & Trustless",
                  description: "Your funds are protected by blockchain technology. No middlemen, no trust required.",
                },
                {
                  icon: Coins,
                  title: "Crypto Payouts",
                  description: "Instant deposits and withdrawals. Your winnings paid directly to your wallet.",
                },
                {
                  icon: Gift,
                  title: "Earn Free Crypto",
                  description: "Watch ads or complete tasks to earn crypto. Start betting without depositing.",
                },
              ].map((feature, index) => (
                <Card 
                  key={feature.title} 
                  className="retro-card group"
                  data-testid={`feature-card-${index}`}
                >
                  <CardContent className="p-6 text-center">
                    <div className="inline-flex p-4 rounded-full bg-primary/20 mb-4 group-hover:neon-glow transition-all">
                      <feature.icon className="h-8 w-8 text-primary" />
                    </div>
                    <h3 className="font-display text-lg uppercase tracking-wide mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {feature.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 border-t border-primary/20 bg-card/30" data-testid="section-sports">
          <div className="container mx-auto px-4">
            <h2 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-wider text-center mb-4">
              <span className="text-primary neon-text-subtle">Bet On Your Favorites</span>
            </h2>
            <p className="text-muted-foreground text-center max-w-xl mx-auto mb-16">
              Live odds on all major sports leagues
            </p>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-4 max-w-4xl mx-auto">
              {[
                { name: "NFL", icon: "🏈" },
                { name: "NBA", icon: "🏀" },
                { name: "Soccer", icon: "⚽" },
                { name: "MLB", icon: "⚾" },
                { name: "NHL", icon: "🏒" },
              ].map((sport, index) => (
                <div
                  key={sport.name}
                  className="p-6 rounded-lg border border-primary/20 bg-background text-center hover:border-primary hover:neon-border-subtle transition-all cursor-pointer"
                  data-testid={`sport-${index}`}
                >
                  <span className="text-4xl mb-3 block">{sport.icon}</span>
                  <span className="font-display text-sm uppercase tracking-wide">{sport.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-24 border-t border-primary/20" data-testid="section-cta">
          <div className="container mx-auto px-4 text-center">
            <h2 className="font-display text-3xl md:text-4xl font-bold uppercase tracking-wider mb-4">
              <span className="text-primary neon-text-subtle">Ready to Win?</span>
            </h2>
            <p className="text-muted-foreground max-w-xl mx-auto mb-8">
              Join thousands of players already winning on Bet Rivalis. 
              Connect your wallet and start betting today.
            </p>
            <button 
              onClick={() => setShowWalletModal(true)}
              className="font-display uppercase tracking-wide px-8 py-3 text-lg border border-primary bg-primary text-primary-foreground rounded hover:bg-primary/90 transition-colors glow-pulse inline-flex items-center gap-2"
              data-testid="button-cta-connect"
            >
              <Wallet className="h-5 w-5" />
              Connect Wallet
            </button>
          </div>
        </section>
      </main>

      <footer className="border-t border-primary/20 py-8">
        <div className="container mx-auto px-4 text-center">
          <span className="font-display text-lg text-primary neon-text-subtle">BET RIVALIS</span>
          <p className="text-xs text-muted-foreground mt-2">
            &copy; 2024 Bet Rivalis. All rights reserved. Bet responsibly.
          </p>
        </div>
      </footer>
    </div>
  );
}
