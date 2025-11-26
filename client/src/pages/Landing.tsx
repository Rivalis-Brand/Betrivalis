import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Wallet, 
  Trophy, 
  Coins, 
  Zap, 
  Shield, 
  Users, 
  ArrowRight,
  TrendingUp,
  Gift
} from "lucide-react";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background grid-pattern">
      <header className="fixed top-0 left-0 right-0 z-50 border-b-2 border-primary/50 bg-background/95 backdrop-blur">
        <div className="container mx-auto flex h-16 items-center justify-between px-4">
          <span className="font-display text-2xl font-bold tracking-wider text-primary neon-text flicker">
            RIVALIS
          </span>
          <a href="/api/login">
            <Button className="neon-border-subtle" data-testid="button-connect-wallet">
              <Wallet className="mr-2 h-4 w-4" />
              <span className="font-display uppercase tracking-wide">Connect</span>
            </Button>
          </a>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary to-transparent" />
      </header>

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
              <span className="text-primary neon-text flicker">RIVALIS</span>
            </h1>

            <p className="text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto mb-8 font-sans animate-fade-in">
              The ultimate crypto sports betting platform. Connect your wallet, 
              place wagers, and win big.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-12 animate-fade-in">
              <a href="/api/login">
                <Button size="lg" className="neon-border-subtle text-lg px-8" data-testid="button-get-started">
                  <span className="font-display uppercase tracking-wide">Get Started</span>
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </a>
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
              <span className="text-primary neon-text-subtle">Why Choose Rivalis</span>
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
              Join thousands of players already winning on Rivalis. 
              Connect your wallet and start betting today.
            </p>
            <a href="/api/login">
              <Button size="lg" className="neon-border-subtle text-lg px-8 glow-pulse" data-testid="button-cta-connect">
                <Wallet className="mr-2 h-5 w-5" />
                <span className="font-display uppercase tracking-wide">Connect Wallet</span>
              </Button>
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-primary/20 py-8">
        <div className="container mx-auto px-4 text-center">
          <span className="font-display text-lg text-primary neon-text-subtle">RIVALIS</span>
          <p className="text-xs text-muted-foreground mt-2">
            &copy; 2024 Rivalis. All rights reserved. Bet responsibly.
          </p>
        </div>
      </footer>
    </div>
  );
}
