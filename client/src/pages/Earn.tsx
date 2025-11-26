import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Header } from "@/components/Header";
import { EarnCrypto } from "@/components/EarnCrypto";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { OfferwallTask } from "@shared/schema";

export default function Earn() {
  const { isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();
  const [isWatchingAd, setIsWatchingAd] = useState(false);
  const [completedTaskIds, setCompletedTaskIds] = useState<string[]>([]);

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

  const { data: tasks = [] } = useQuery<OfferwallTask[]>({
    queryKey: ["/api/offerwall/tasks"],
    enabled: isAuthenticated,
  });

  const watchAdMutation = useMutation({
    mutationFn: async (adToken: string) => {
      return apiRequest("POST", "/api/rewards/watch-ad", {
        adToken,
        adProvider: "aads",
      });
    },
    onSuccess: (data: any) => {
      toast({
        title: "Reward Earned!",
        description: `You earned ${data.reward} ETH!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      setIsWatchingAd(false);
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
        description: "Failed to claim reward. Please try again.",
        variant: "destructive",
      });
      setIsWatchingAd(false);
    },
  });

  const completeTaskMutation = useMutation({
    mutationFn: async (taskId: string) => {
      return apiRequest("POST", `/api/offerwall/complete/${taskId}`);
    },
    onSuccess: (data: any, taskId: string) => {
      toast({
        title: "Task Started!",
        description: "Complete the task to earn your reward.",
      });
      setCompletedTaskIds((prev) => [...prev, taskId]);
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
        description: "Failed to start task. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleStartWatchingAd = () => {
    setIsWatchingAd(true);
  };

  const handleWatchAd = (adToken: string) => {
    setIsWatchingAd(false);
    watchAdMutation.mutate(adToken);
  };

  const handleCompleteTask = (taskId: string) => {
    completeTaskMutation.mutate(taskId);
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
        <EarnCrypto
          tasks={tasks}
          onStartWatchAd={handleStartWatchingAd}
          onWatchAd={handleWatchAd}
          onCompleteTask={handleCompleteTask}
          isWatchingAd={isWatchingAd}
          adReward="0.001"
          completedTaskIds={completedTaskIds}
        />
      </main>
    </div>
  );
}
