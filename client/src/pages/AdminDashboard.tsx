import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { formatCrypto, formatWalletAddress } from "@/lib/authUtils";
import { Shield, LogOut, TrendingUp, Wallet, Clock, Plus, Minus } from "lucide-react";
import type { User, Transaction } from "@shared/schema";

interface UserWithStats extends User {
  transactionCount: number;
  totalTransacted: string;
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [showUserDetails, setShowUserDetails] = useState(false);
  const [bonusAmount, setBonusAmount] = useState("");
  const [bonusReason, setBonusReason] = useState("");
  const [deductAmount, setDeductAmount] = useState("");
  const [deductReason, setDeductReason] = useState("");

  const { data: users = [], isLoading: usersLoading } = useQuery<UserWithStats[]>({
    queryKey: ["/api/admin/users"],
  });

  const { data: selectedUserTransactions = [] } = useQuery<Transaction[]>({
    queryKey: ["/api/admin/users", selectedUser?.id, "transactions"],
    enabled: !!selectedUser,
  });

  const bonusMutation = useMutation({
    mutationFn: async () => {
      if (!selectedUser) return;
      return apiRequest(`/api/admin/users/${selectedUser.id}/bonus`, {
        method: "POST",
        body: { amount: bonusAmount, reason: bonusReason },
      });
    },
    onSuccess: () => {
      toast({
        title: "Bonus Applied",
        description: `${bonusAmount} ETH bonus added`,
      });
      setBonusAmount("");
      setBonusReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to apply bonus",
        variant: "destructive",
      });
    },
  });

  const deductMutation = useMutation({
    mutationFn: async () => {
      if (!selectedUser) return;
      return apiRequest(`/api/admin/users/${selectedUser.id}/deduct`, {
        method: "POST",
        body: { amount: deductAmount, reason: deductReason },
      });
    },
    onSuccess: () => {
      toast({
        title: "Funds Deducted",
        description: `${deductAmount} ETH deducted`,
      });
      setDeductAmount("");
      setDeductReason("");
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to deduct funds",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    window.location.href = "/api/logout";
  };

  const filteredUsers = users.filter(
    (user) =>
      user.email?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.firstName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      user.walletAddress?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalBalance = users.reduce(
    (sum, user) => sum + parseFloat(user.balance || "0"),
    0
  );

  const totalWagered = users.reduce(
    (sum, user) => sum + parseFloat(user.totalWagered || "0"),
    0
  );

  return (
    <div className="min-h-screen bg-background grid-pattern">
      <header className="sticky top-0 z-50 border-b-2 border-primary/50 bg-background/95 backdrop-blur">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Shield className="h-6 w-6 text-primary" />
            <h1 className="font-display text-2xl font-bold uppercase tracking-wider text-primary">
              Admin Dashboard
            </h1>
          </div>
          <Button
            variant="outline"
            onClick={handleLogout}
            className="border-primary/50"
            data-testid="button-admin-logout"
          >
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-6">
        {/* Stats */}
        <div className="grid md:grid-cols-3 gap-4 mb-8">
          <Card className="retro-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Users</p>
                  <p className="font-display text-2xl text-primary font-bold">
                    {users.length}
                  </p>
                </div>
                <Wallet className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="retro-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Balance</p>
                  <p className="font-display text-2xl text-primary font-bold">
                    {formatCrypto(totalBalance.toString())}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card className="retro-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Total Wagered</p>
                  <p className="font-display text-2xl text-primary font-bold">
                    {formatCrypto(totalWagered.toString())}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-primary opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Users List */}
        <Card className="retro-card">
          <CardHeader>
            <CardTitle className="font-display text-lg uppercase tracking-wide flex items-center justify-between">
              <span>User Accounts</span>
              <div className="w-48">
                <Input
                  placeholder="Search users..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="retro-input text-sm"
                  data-testid="input-search-users"
                />
              </div>
            </CardTitle>
          </CardHeader>

          <CardContent>
            {usersLoading ? (
              <div className="flex justify-center py-8">
                <div className="h-8 w-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : (
              <ScrollArea className="h-96">
                <div className="space-y-2 pr-4">
                  {filteredUsers.length > 0 ? (
                    filteredUsers.map((user) => (
                      <div
                        key={user.id}
                        className="p-3 rounded-lg border border-primary/20 hover:border-primary/50 transition-colors cursor-pointer"
                        onClick={() => {
                          setSelectedUser(user);
                          setShowUserDetails(true);
                        }}
                        data-testid={`user-row-${user.id}`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-medium text-sm">
                              {user.firstName} {user.lastName}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {user.email}
                            </p>
                            {user.walletAddress && (
                              <p className="text-xs text-primary font-mono">
                                {formatWalletAddress(user.walletAddress)}
                              </p>
                            )}
                          </div>
                          <div className="text-right">
                            <Badge
                              variant={user.isAdmin ? "secondary" : "outline"}
                              className="mb-2"
                              data-testid={`badge-admin-${user.id}`}
                            >
                              {user.isAdmin ? "ADMIN" : "USER"}
                            </Badge>
                            <p className="text-xs font-mono">
                              {formatCrypto(user.balance || "0")} ETH
                            </p>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="text-center text-muted-foreground py-8">
                      No users found
                    </p>
                  )}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>
      </main>

      {/* User Details Dialog */}
      <Dialog open={showUserDetails} onOpenChange={setShowUserDetails}>
        <DialogContent className="max-w-2xl bg-card border-primary/50">
          <DialogHeader>
            <DialogTitle className="font-display text-xl uppercase tracking-wider">
              {selectedUser?.firstName} {selectedUser?.lastName}
            </DialogTitle>
            <DialogDescription>
              User Account Details & Transaction History
            </DialogDescription>
          </DialogHeader>

          {selectedUser && (
            <div className="space-y-6">
              <Tabs defaultValue="info" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="info">Info</TabsTrigger>
                  <TabsTrigger value="transactions">Transactions</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                </TabsList>

                <TabsContent value="info" className="space-y-4">
              {/* User Info */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs text-muted-foreground">Email</label>
                  <p className="text-sm font-mono">{selectedUser.email}</p>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Balance</label>
                  <p className="text-sm font-mono text-primary">
                    {formatCrypto(selectedUser.balance || "0")} ETH
                  </p>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Total Wagered</label>
                  <p className="text-sm font-mono">
                    {formatCrypto(selectedUser.totalWagered || "0")} ETH
                  </p>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Total Won</label>
                  <p className="text-sm font-mono">
                    {formatCrypto(selectedUser.totalWon || "0")} ETH
                  </p>
                </div>
                <div>
                  <label className="text-xs text-muted-foreground">Win Rate</label>
                  <p className="text-sm font-mono">
                    {selectedUser.winCount + selectedUser.lossCount > 0
                      ? (
                          (selectedUser.winCount /
                            (selectedUser.winCount + selectedUser.lossCount)) *
                          100
                        ).toFixed(1)
                      : "0"}
                    %
                  </p>
                </div>
                {selectedUser.walletAddress && (
                  <div>
                    <label className="text-xs text-muted-foreground">Wallet</label>
                    <p className="text-sm font-mono text-primary">
                      {formatWalletAddress(selectedUser.walletAddress)}
                    </p>
                  </div>
                )}
              </div>
                </TabsContent>

                <TabsContent value="transactions" className="space-y-4">
              {/* Transactions */}
              <div>
                <h3 className="font-display text-sm uppercase tracking-wide mb-3 text-primary">
                  Recent Transactions
                </h3>
                <ScrollArea className="h-64 border border-primary/20 rounded-lg p-3">
                  <div className="space-y-2">
                    {selectedUserTransactions.length > 0 ? (
                      selectedUserTransactions.map((tx) => (
                        <div
                          key={tx.id}
                          className="p-2 rounded bg-background/50 border border-primary/10 text-xs"
                          data-testid={`tx-${tx.id}`}
                        >
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-mono uppercase text-primary">
                              {tx.type}
                            </span>
                            <Badge
                              variant={
                                tx.status === "completed"
                                  ? "secondary"
                                  : tx.status === "failed"
                                    ? "destructive"
                                    : "outline"
                              }
                            >
                              {tx.status}
                            </Badge>
                          </div>
                          <p className="text-muted-foreground">
                            {tx.description}
                          </p>
                          <div className="flex justify-between mt-1">
                            <span className="font-mono">
                              {formatCrypto(tx.amount)} ETH
                            </span>
                            <span className="text-muted-foreground">
                              {new Date(tx.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center text-muted-foreground py-8">
                        No transactions
                      </p>
                    )}
                  </div>
                </ScrollArea>
              </div>
                </TabsContent>

                <TabsContent value="actions" className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Apply Bonus */}
                    <Card className="retro-card border-primary/50">
                      <CardHeader>
                        <CardTitle className="font-display text-sm uppercase tracking-wide flex items-center gap-2">
                          <Plus className="h-4 w-4 text-green-500" />
                          Apply Bonus
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="bonus-amount" className="text-xs">
                            Amount (ETH)
                          </Label>
                          <Input
                            id="bonus-amount"
                            type="number"
                            step="0.001"
                            value={bonusAmount}
                            onChange={(e) => setBonusAmount(e.target.value)}
                            placeholder="0.001"
                            className="retro-input text-sm"
                            data-testid="input-bonus-amount"
                          />
                        </div>
                        <div>
                          <Label htmlFor="bonus-reason" className="text-xs">
                            Reason
                          </Label>
                          <Input
                            id="bonus-reason"
                            value={bonusReason}
                            onChange={(e) => setBonusReason(e.target.value)}
                            placeholder="e.g., Sign-up bonus"
                            className="retro-input text-sm"
                            data-testid="input-bonus-reason"
                          />
                        </div>
                        <Button
                          onClick={() => bonusMutation.mutate()}
                          disabled={bonusMutation.isPending || !bonusAmount || !bonusReason}
                          className="w-full bg-green-600 hover:bg-green-700 text-white"
                          data-testid="button-apply-bonus"
                        >
                          {bonusMutation.isPending ? "Applying..." : "Apply Bonus"}
                        </Button>
                      </CardContent>
                    </Card>

                    {/* Deduct Funds */}
                    <Card className="retro-card border-destructive/50">
                      <CardHeader>
                        <CardTitle className="font-display text-sm uppercase tracking-wide flex items-center gap-2">
                          <Minus className="h-4 w-4 text-destructive" />
                          Deduct Funds
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-3">
                        <div>
                          <Label htmlFor="deduct-amount" className="text-xs">
                            Amount (ETH)
                          </Label>
                          <Input
                            id="deduct-amount"
                            type="number"
                            step="0.001"
                            value={deductAmount}
                            onChange={(e) => setDeductAmount(e.target.value)}
                            placeholder="0.001"
                            className="retro-input text-sm"
                            data-testid="input-deduct-amount"
                          />
                        </div>
                        <div>
                          <Label htmlFor="deduct-reason" className="text-xs">
                            Reason
                          </Label>
                          <Input
                            id="deduct-reason"
                            value={deductReason}
                            onChange={(e) => setDeductReason(e.target.value)}
                            placeholder="e.g., Fraudulent activity"
                            className="retro-input text-sm"
                            data-testid="input-deduct-reason"
                          />
                        </div>
                        <Button
                          onClick={() => deductMutation.mutate()}
                          disabled={deductMutation.isPending || !deductAmount || !deductReason}
                          className="w-full bg-destructive hover:bg-destructive/90 text-white"
                          data-testid="button-deduct-funds"
                        >
                          {deductMutation.isPending ? "Deducting..." : "Deduct Funds"}
                        </Button>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
