import { useEffect } from "react";
import { Header } from "@/components/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { formatCrypto, formatWalletAddress } from "@/lib/authUtils";
import { 
  User, 
  Wallet, 
  Trophy, 
  TrendingUp, 
  Clock, 
  Shield,
  Settings,
  Bell,
  Lock
} from "lucide-react";

export default function Profile() {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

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

  const totalWagered = parseFloat(user?.totalWagered || "0");
  const totalWon = parseFloat(user?.totalWon || "0");
  const winCount = user?.winCount || 0;
  const lossCount = user?.lossCount || 0;
  const totalBets = winCount + lossCount;
  const winRate = totalBets > 0 ? ((winCount / totalBets) * 100).toFixed(1) : "0.0";
  const memberSince = user?.createdAt 
    ? new Date(user.createdAt).toLocaleDateString("en-US", { month: "long", year: "numeric" })
    : "Unknown";

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <Header />

      <main className="container mx-auto px-4 py-6">
        <div className="space-y-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <Card className="retro-card lg:col-span-1" data-testid="card-profile-info">
              <CardContent className="p-6 text-center">
                <Avatar className="h-24 w-24 mx-auto mb-4 border-4 border-primary/50">
                  <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || "User"} />
                  <AvatarFallback className="bg-primary/20 text-primary text-2xl font-display">
                    {user?.firstName?.[0] || user?.email?.[0]?.toUpperCase() || "U"}
                  </AvatarFallback>
                </Avatar>

                <h2 className="font-display text-xl font-bold text-foreground" data-testid="text-profile-name">
                  {user?.firstName} {user?.lastName}
                </h2>
                <p className="text-sm text-muted-foreground" data-testid="text-profile-email">
                  {user?.email}
                </p>

                {user?.walletAddress && (
                  <Badge variant="secondary" className="mt-3 font-mono text-xs">
                    {formatWalletAddress(user.walletAddress)}
                  </Badge>
                )}

                <div className="mt-6 p-4 rounded-lg bg-background border border-primary/20">
                  <p className="text-xs text-muted-foreground mb-1">Balance</p>
                  <p className="font-mono text-2xl font-bold text-primary neon-text" data-testid="text-profile-balance">
                    {formatCrypto(user?.balance)} ETH
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-center gap-2 text-xs text-muted-foreground">
                  <Clock className="h-3 w-3" />
                  Member since {memberSince}
                </div>
              </CardContent>
            </Card>

            <div className="lg:col-span-2">
              <Tabs defaultValue="stats" className="w-full">
                <TabsList className="grid w-full grid-cols-3 bg-card mb-4">
                  <TabsTrigger value="stats" className="font-sans uppercase text-xs">
                    <Trophy className="mr-1 h-3 w-3" />
                    Stats
                  </TabsTrigger>
                  <TabsTrigger value="account" className="font-sans uppercase text-xs">
                    <User className="mr-1 h-3 w-3" />
                    Account
                  </TabsTrigger>
                  <TabsTrigger value="settings" className="font-sans uppercase text-xs">
                    <Settings className="mr-1 h-3 w-3" />
                    Settings
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="stats">
                  <Card className="retro-card" data-testid="card-stats">
                    <CardHeader>
                      <CardTitle className="font-display text-lg uppercase tracking-wider">
                        Betting Statistics
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div className="grid grid-cols-2 gap-4">
                        <div className="p-4 rounded-lg bg-background border border-primary/20">
                          <p className="text-xs text-muted-foreground">Total Wagered</p>
                          <p className="font-mono text-xl font-bold text-foreground">
                            {formatCrypto(totalWagered)} ETH
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-background border border-primary/20">
                          <p className="text-xs text-muted-foreground">Total Won</p>
                          <p className="font-mono text-xl font-bold text-green-400">
                            {formatCrypto(totalWon)} ETH
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-background border border-primary/20">
                          <p className="text-xs text-muted-foreground">Win Rate</p>
                          <p className="font-mono text-xl font-bold text-primary">
                            {winRate}%
                          </p>
                        </div>
                        <div className="p-4 rounded-lg bg-background border border-primary/20">
                          <p className="text-xs text-muted-foreground">Total Bets</p>
                          <p className="font-mono text-xl font-bold text-foreground">
                            {totalBets}
                          </p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {winCount}W - {lossCount}L
                          </p>
                        </div>
                      </div>

                      <div className="p-4 rounded-lg bg-background border border-primary/20">
                        <p className="text-xs text-muted-foreground mb-3">Favorite Sports</p>
                        <div className="flex flex-wrap gap-2">
                          <Badge variant="secondary">NFL</Badge>
                          <Badge variant="secondary">NBA</Badge>
                          <Badge variant="secondary">Soccer</Badge>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="account">
                  <Card className="retro-card" data-testid="card-account">
                    <CardHeader>
                      <CardTitle className="font-display text-lg uppercase tracking-wider">
                        Account Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20">
                        <div className="flex items-center gap-3">
                          <Wallet className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Connected Wallet</p>
                            <p className="text-xs text-muted-foreground font-mono">
                              {user?.walletAddress 
                                ? formatWalletAddress(user.walletAddress)
                                : "No wallet connected"
                              }
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="border-primary/30">
                          {user?.walletAddress ? "Change" : "Connect"}
                        </Button>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20">
                        <div className="flex items-center gap-3">
                          <Shield className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Security Status</p>
                            <p className="text-xs text-muted-foreground">
                              Account secured with authentication
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="bg-green-500/20 text-green-400">
                          Secure
                        </Badge>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20">
                        <div className="flex items-center gap-3">
                          <TrendingUp className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Account Tier</p>
                            <p className="text-xs text-muted-foreground">
                              Standard Member
                            </p>
                          </div>
                        </div>
                        <Badge variant="secondary">Standard</Badge>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                <TabsContent value="settings">
                  <Card className="retro-card" data-testid="card-settings">
                    <CardHeader>
                      <CardTitle className="font-display text-lg uppercase tracking-wider">
                        Settings
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20">
                        <div className="flex items-center gap-3">
                          <Bell className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Notifications</p>
                            <p className="text-xs text-muted-foreground">
                              Bet results, promotions
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="border-primary/30">
                          Configure
                        </Button>
                      </div>

                      <div className="flex items-center justify-between p-4 rounded-lg bg-background border border-primary/20">
                        <div className="flex items-center gap-3">
                          <Lock className="h-5 w-5 text-primary" />
                          <div>
                            <p className="text-sm font-medium">Privacy</p>
                            <p className="text-xs text-muted-foreground">
                              Manage your data settings
                            </p>
                          </div>
                        </div>
                        <Button variant="outline" size="sm" className="border-primary/30">
                          Manage
                        </Button>
                      </div>

                      <div className="pt-4 border-t border-primary/20">
                        <a href="/api/logout">
                          <Button variant="destructive" className="w-full" data-testid="button-logout">
                            Log Out
                          </Button>
                        </a>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
