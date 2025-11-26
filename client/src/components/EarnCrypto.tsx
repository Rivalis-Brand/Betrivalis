import { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Play, Gift, Clock, CheckCircle, Coins, Video, ExternalLink, Zap } from "lucide-react";
import { formatCrypto } from "@/lib/authUtils";
import type { OfferwallTask } from "@shared/schema";

interface EarnCryptoProps {
  tasks: OfferwallTask[];
  onWatchAd: (adToken: string) => void;
  onCompleteTask: (taskId: string) => void;
  isWatchingAd: boolean;
  adReward: string;
  completedTaskIds: string[];
}

export function EarnCrypto({
  tasks,
  onWatchAd,
  onCompleteTask,
  isWatchingAd,
  adReward,
  completedTaskIds,
}: EarnCryptoProps) {
  const [adProgress, setAdProgress] = useState(0);
  const adFrameRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isWatchingAd) {
      // Load Aads script if not already loaded
      if (!(window as any).aads) {
        const script = document.createElement('script');
        script.src = '//cdn.a-ads.com/scripts/aads.js';
        script.async = true;
        document.body.appendChild(script);
      }
    }
  }, [isWatchingAd]);

  const handleWatchAd = () => {
    setAdProgress(0);
    
    // Generate a session token for this ad view
    const adToken = `aad_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    // Simulate ad watching and then call callback with token
    // In a real scenario, Aads would provide completion callback
    const interval = setInterval(() => {
      setAdProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          // Call onWatchAd with token after ad completes
          onWatchAd(adToken);
          return 100;
        }
        return prev + 2;
      });
    }, 300); // Faster progression for demo
  };

  return (
    <div className="space-y-6" data-testid="earn-crypto-section">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl font-bold uppercase tracking-wider text-primary neon-text mb-2">
          Earn Crypto
        </h1>
        <p className="text-muted-foreground">
          Watch ads or complete tasks to earn crypto for betting
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="retro-card" data-testid="card-rewarded-ads">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Video className="h-5 w-5 text-primary" />
              <CardTitle className="font-display text-lg uppercase tracking-wider">
                Rewarded Video
              </CardTitle>
            </div>
            <CardDescription>
              Watch a video ad to earn instant crypto rewards
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <div className="relative aspect-video rounded-lg bg-background border-2 border-primary/30 overflow-hidden flex items-center justify-center">
              {isWatchingAd ? (
                <div ref={adFrameRef} className="w-full h-full flex items-center justify-center">
                  <div id="frame" style={{width: "100%", margin: "auto", position: "relative", zIndex: 99998}}>
                    <iframe data-aa='2418613' src='//acceptable.a-ads.com/2418613/?size=Adaptive'
                      style={{border:"0", padding:"0", width:"100%", height:"auto", overflow:"hidden", display: "block", margin: "auto"}}
                      allowFullScreen
                    />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3 text-center p-6">
                  <div className="p-4 rounded-full bg-primary/20 neon-glow">
                    <Play className="h-8 w-8 text-primary" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Click to watch an ad
                  </p>
                </div>
              )}
            </div>

            {isWatchingAd && (
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-mono text-primary">{adProgress}%</span>
                </div>
                <Progress value={adProgress} className="h-2" />
              </div>
            )}

            <div className="flex items-center justify-between p-3 rounded-lg bg-background border border-primary/20">
              <div className="flex items-center gap-2">
                <Coins className="h-4 w-4 text-primary" />
                <span className="text-sm text-muted-foreground">Reward:</span>
              </div>
              <span className="font-mono text-lg font-bold text-primary neon-text-subtle">
                {formatCrypto(adReward)} ETH
              </span>
            </div>
          </CardContent>

          <CardFooter>
            <Button
              className="w-full neon-border-subtle"
              onClick={handleWatchAd}
              disabled={isWatchingAd}
              data-testid="button-watch-ad"
            >
              {isWatchingAd ? (
                <span className="flex items-center gap-2">
                  <Clock className="h-4 w-4 animate-spin" />
                  Watching...
                </span>
              ) : (
                <span className="flex items-center gap-2 font-display uppercase tracking-wide">
                  <Play className="h-4 w-4" />
                  Watch Video
                </span>
              )}
            </Button>
          </CardFooter>
        </Card>

        <Card className="retro-card" data-testid="card-offerwall">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Gift className="h-5 w-5 text-primary" />
              <CardTitle className="font-display text-lg uppercase tracking-wider">
                Offerwall Tasks
              </CardTitle>
            </div>
            <CardDescription>
              Complete tasks to earn larger crypto rewards
            </CardDescription>
          </CardHeader>

          <CardContent>
            <ScrollArea className="h-[300px] pr-4">
              <div className="space-y-3">
                {tasks.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <Gift className="h-12 w-12 text-muted-foreground mb-4" />
                    <p className="text-sm text-muted-foreground">No tasks available</p>
                    <p className="text-xs text-muted-foreground">Check back later for new offers</p>
                  </div>
                ) : (
                  tasks.map((task) => {
                    const isCompleted = completedTaskIds.includes(task.id);
                    return (
                      <div
                        key={task.id}
                        className={`p-4 rounded-lg border transition-all ${
                          isCompleted
                            ? "border-green-500/30 bg-green-500/5"
                            : "border-primary/20 bg-background hover:border-primary/40"
                        }`}
                        data-testid={`task-${task.id}`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${isCompleted ? "bg-green-500/20" : "bg-primary/20"}`}>
                            {isCompleted ? (
                              <CheckCircle className="h-5 w-5 text-green-400" />
                            ) : (
                              <Zap className="h-5 w-5 text-primary" />
                            )}
                          </div>
                          
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 mb-1">
                              <h4 className="text-sm font-medium text-foreground truncate">
                                {task.title}
                              </h4>
                              <Badge variant="secondary" className="text-xs shrink-0">
                                {task.provider}
                              </Badge>
                            </div>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {task.description}
                            </p>
                          </div>

                          <div className="text-right shrink-0">
                            <p className="font-mono text-sm font-bold text-primary">
                              {formatCrypto(task.reward)} ETH
                            </p>
                            {!isCompleted && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="mt-2 h-7 text-xs border-primary/30"
                                onClick={() => onCompleteTask(task.id)}
                                data-testid={`button-complete-task-${task.id}`}
                              >
                                <ExternalLink className="mr-1 h-3 w-3" />
                                Start
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>

      <Card className="retro-card overflow-visible" data-testid="card-earn-info">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
            <div className="p-4 rounded-full bg-primary/20 shrink-0 neon-glow">
              <Coins className="h-8 w-8 text-primary" />
            </div>
            <div className="flex-1">
              <h3 className="font-display text-lg font-bold uppercase tracking-wide text-foreground mb-1">
                How It Works
              </h3>
              <p className="text-sm text-muted-foreground">
                Earn crypto by watching short video ads or completing simple tasks from our partners. 
                Rewards are instantly credited to your account balance and can be used for betting.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
