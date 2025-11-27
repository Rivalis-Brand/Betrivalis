import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { z } from "zod";

// Admin middleware
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

function isAdmin(req: any, res: Response, next: any) {
  if (!req.session.adminAuth) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

interface ConnectedClient {
  ws: WebSocket;
  userId?: string;
  userName?: string;
  userImage?: string;
}

const connectedClients = new Set<ConnectedClient>();

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup auth middleware
  await setupAuth(app);

  // Auth routes
  app.get("/api/auth/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Stats endpoint
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching stats:", error);
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  // Events endpoints
  app.get("/api/events", async (req, res) => {
    try {
      const events = await storage.getEvents();
      res.json(events);
    } catch (error) {
      console.error("Error fetching events:", error);
      res.status(500).json({ message: "Failed to fetch events" });
    }
  });

  app.get("/api/events/:id", async (req, res) => {
    try {
      const event = await storage.getEvent(req.params.id);
      if (!event) {
        return res.status(404).json({ message: "Event not found" });
      }
      res.json(event);
    } catch (error) {
      console.error("Error fetching event:", error);
      res.status(500).json({ message: "Failed to fetch event" });
    }
  });

  // Wagers endpoints
  app.get("/api/wagers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const wagers = await storage.getWagers(userId);
      
      // Fetch associated events for each wager
      const wagersWithEvents = await Promise.all(
        wagers.map(async (wager) => {
          const event = await storage.getEvent(wager.eventId);
          return { ...wager, event };
        })
      );
      
      res.json(wagersWithEvents);
    } catch (error) {
      console.error("Error fetching wagers:", error);
      res.status(500).json({ message: "Failed to fetch wagers" });
    }
  });

  const placeBetsSchema = z.object({
    bets: z.array(z.object({
      eventId: z.string(),
      betType: z.string(),
      selection: z.string(),
      odds: z.number(),
      amount: z.number().positive(),
    })),
  });

  app.post("/api/wagers", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { bets } = placeBetsSchema.parse(req.body);

      // Get user to check balance
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const totalAmount = bets.reduce((sum, bet) => sum + bet.amount, 0);
      const balance = parseFloat(user.balance || "0");

      if (totalAmount > balance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Create wagers
      const createdWagers = await Promise.all(
        bets.map(async (bet) => {
          const potentialPayout = bet.amount * bet.odds;
          return storage.createWager({
            userId,
            eventId: bet.eventId,
            betType: bet.betType,
            selection: bet.selection,
            odds: bet.odds.toString(),
            amount: bet.amount.toString(),
            potentialPayout: potentialPayout.toString(),
            status: "pending",
          });
        })
      );

      // Deduct from balance
      await storage.updateUserBalance(userId, (-totalAmount).toString());

      // Create transaction
      await storage.createTransaction({
        userId,
        type: "wager",
        amount: (-totalAmount).toString(),
        status: "completed",
        description: `Placed ${bets.length} bet(s)`,
      });

      res.json({ wagers: createdWagers });
    } catch (error) {
      console.error("Error placing wagers:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data" });
      }
      res.status(500).json({ message: "Failed to place wagers" });
    }
  });

  // Transactions endpoints
  app.get("/api/transactions", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  // Wallet endpoints
  app.post("/api/wallet/connect", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { address } = req.body;

      if (!address || !address.startsWith("0x") || address.length !== 42) {
        return res.status(400).json({ message: "Invalid wallet address" });
      }

      await storage.updateUserWallet(userId, address);
      res.json({ success: true });
    } catch (error) {
      console.error("Error connecting wallet:", error);
      res.status(500).json({ message: "Failed to connect wallet" });
    }
  });

  app.post("/api/wallet/deposit", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { amount } = req.body;

      const depositAmount = parseFloat(amount);
      if (isNaN(depositAmount) || depositAmount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      // In a real app, this would interact with the blockchain
      // For MVP, we simulate the deposit
      await storage.updateUserBalance(userId, amount);
      
      await storage.createTransaction({
        userId,
        type: "deposit",
        amount,
        status: "completed",
        description: "Crypto deposit",
      });

      // 100% deposit bonus for up to $100
      const bonusAmount = Math.min(depositAmount, 100);
      await storage.updateUserBalance(userId, bonusAmount.toString());
      
      await storage.createTransaction({
        userId,
        type: "reward_admin",
        amount: bonusAmount.toString(),
        status: "completed",
        description: `100% deposit bonus (${bonusAmount === 100 ? "capped at $100" : "full match"})`,
      });

      res.json({ success: true, amount, bonus: bonusAmount });
    } catch (error) {
      console.error("Error processing deposit:", error);
      res.status(500).json({ message: "Failed to process deposit" });
    }
  });

  app.post("/api/wallet/withdraw", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { amount } = req.body;

      const withdrawAmount = parseFloat(amount);
      if (isNaN(withdrawAmount) || withdrawAmount <= 0) {
        return res.status(400).json({ message: "Invalid amount" });
      }

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Minimum withdrawal $50
      if (withdrawAmount < 50) {
        return res.status(400).json({ message: "Minimum withdrawal is $50" });
      }

      const balance = parseFloat(user.balance || "0");
      if (withdrawAmount > balance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // In a real app, this would interact with the blockchain
      await storage.updateUserBalance(userId, (-withdrawAmount).toString());
      
      await storage.createTransaction({
        userId,
        type: "withdrawal",
        amount: (-withdrawAmount).toString(),
        status: "completed",
        description: "Crypto withdrawal",
      });

      res.json({ success: true, amount });
    } catch (error) {
      console.error("Error processing withdrawal:", error);
      res.status(500).json({ message: "Failed to process withdrawal" });
    }
  });

  // Rewards endpoints
  app.post("/api/rewards/watch-ad", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { adToken, adProvider } = req.body;

      // Verify ad token with the provider
      if (!adToken || !adProvider) {
        return res.status(400).json({ 
          message: "Ad verification required. Please watch the complete ad." 
        });
      }

      // TODO: Implement provider-specific verification
      // For now, we verify the token exists and is non-empty
      if (typeof adToken !== "string" || adToken.trim().length === 0) {
        return res.status(400).json({ 
          message: "Invalid ad token" 
        });
      }

      const reward = "0.001"; // 0.001 ETH per ad

      await storage.updateUserBalance(userId, reward);
      
      await storage.createTransaction({
        userId,
        type: "reward_ad",
        amount: reward,
        status: "completed",
        description: `Rewarded video ad (${adProvider})`,
      });

      res.json({ success: true, reward, provider: adProvider });
    } catch (error) {
      console.error("Error processing ad reward:", error);
      res.status(500).json({ message: "Failed to process reward" });
    }
  });

  // Offerwall endpoints
  app.get("/api/offerwall/tasks", isAuthenticated, async (req, res) => {
    try {
      const tasks = await storage.getOfferwallTasks();
      res.json(tasks);
    } catch (error) {
      console.error("Error fetching tasks:", error);
      res.status(500).json({ message: "Failed to fetch tasks" });
    }
  });

  app.post("/api/offerwall/complete/:taskId", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { taskId } = req.params;

      // Check if already completed
      const existing = await storage.getTaskCompletion(userId, taskId);
      if (existing) {
        return res.status(400).json({ message: "Task already completed" });
      }

      await storage.createTaskCompletion({
        userId,
        taskId,
        status: "pending",
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error completing task:", error);
      res.status(500).json({ message: "Failed to complete task" });
    }
  });

  // House games endpoints
  const houseGameSchema = z.object({
    gameType: z.enum(["blackjack", "mines", "dragontower"]),
    betAmount: z.string().regex(/^\d+(\.\d+)?$/),
    multiplier: z.number().positive(),
    result: z.enum(["win", "loss"]),
  });

  app.post("/api/games/play", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { gameType, betAmount, multiplier, result } = houseGameSchema.parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const bet = parseFloat(betAmount);
      const balance = parseFloat(user.balance || "0");

      if (bet > balance) {
        return res.status(400).json({ message: "Insufficient balance" });
      }

      // Deduct bet
      await storage.updateUserBalance(userId, (-bet).toString());
      
      const winAmount = result === "win" ? bet * multiplier : 0;

      // Add winnings if win
      if (result === "win") {
        await storage.updateUserBalance(userId, winAmount.toString());
      }

      // Update stats
      await storage.updateUserStats(userId, result === "win", winAmount.toString());

      // Create transaction
      await storage.createTransaction({
        userId,
        type: "wager",
        amount: result === "win" ? winAmount.toString() : (-bet).toString(),
        status: "completed",
        description: `${gameType} game - ${result === "win" ? `Won ${multiplier}x` : "Lost"}`,
      });

      res.json({
        success: true,
        result,
        winAmount: result === "win" ? winAmount : 0,
        newBalance: balance - bet + (result === "win" ? winAmount : 0),
      });
    } catch (error) {
      console.error("Error processing game:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data" });
      }
      res.status(500).json({ message: "Failed to process game" });
    }
  });

  // Admin endpoints
  app.post("/api/admin/login", async (req: any, res) => {
    try {
      const { password } = req.body;
      if (password === ADMIN_PASSWORD) {
        req.session.adminAuth = true;
        res.json({ success: true });
      } else {
        res.status(401).json({ message: "Invalid password" });
      }
    } catch (error) {
      res.status(500).json({ message: "Login failed" });
    }
  });

  app.get("/api/admin/users", isAdmin, async (req, res) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({ message: "Failed to fetch users" });
    }
  });

  app.get("/api/admin/users/:userId/transactions", isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const transactions = await storage.getTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      res.status(500).json({ message: "Failed to fetch transactions" });
    }
  });

  const bonusSchema = z.object({
    amount: z.string().regex(/^\d+(\.\d+)?$/),
    reason: z.string().min(1),
  });

  app.post("/api/admin/users/:userId/bonus", isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { amount, reason } = bonusSchema.parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      await storage.updateUserBalance(userId, amount);
      await storage.createTransaction({
        userId,
        type: "reward_admin",
        amount,
        status: "completed",
        description: `Admin bonus: ${reason}`,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error applying bonus:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request" });
      }
      res.status(500).json({ message: "Failed to apply bonus" });
    }
  });

  const deductSchema = z.object({
    amount: z.string().regex(/^\d+(\.\d+)?$/),
    reason: z.string().min(1),
  });

  app.post("/api/admin/users/:userId/deduct", isAdmin, async (req, res) => {
    try {
      const { userId } = req.params;
      const { amount, reason } = deductSchema.parse(req.body);

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const balance = parseFloat(user.balance || "0");
      if (parseFloat(amount) > balance) {
        return res.status(400).json({ message: "Insufficient user balance" });
      }

      await storage.updateUserBalance(userId, (-parseFloat(amount)).toString());
      await storage.createTransaction({
        userId,
        type: "deduction_admin",
        amount: (-parseFloat(amount)).toString(),
        status: "completed",
        description: `Admin deduction: ${reason}`,
      });

      res.json({ success: true });
    } catch (error) {
      console.error("Error deducting funds:", error);
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request" });
      }
      res.status(500).json({ message: "Failed to deduct funds" });
    }
  });

  const httpServer = createServer(app);

  // WebSocket setup for real-time chat
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  wss.on("connection", async (ws) => {
    const client: ConnectedClient = { ws };
    connectedClients.add(client);

    // Send current online count
    broadcastOnlineCount();

    // Send chat history
    try {
      const messages = await storage.getChatMessages(50);
      const formattedMessages = messages.reverse().map((msg) => ({
        id: msg.id,
        userId: msg.userId,
        userName: "User", // Would need to join with users table
        message: msg.message,
        createdAt: msg.createdAt?.toISOString(),
      }));
      
      ws.send(JSON.stringify({
        type: "chat_history",
        messages: formattedMessages,
      }));
    } catch (error) {
      console.error("Error sending chat history:", error);
    }

    ws.on("message", async (data) => {
      try {
        const message = JSON.parse(data.toString());
        
        if (message.type === "auth" && message.userId) {
          client.userId = message.userId;
          client.userName = message.userName || "Anonymous";
          client.userImage = message.userImage;
          broadcastOnlineCount();
        }
        
        if (message.type === "chat" && client.userId && message.message) {
          // Save to database
          const chatMsg = await storage.createChatMessage({
            userId: client.userId,
            message: message.message,
          });

          // Broadcast to all clients
          const broadcastMessage = {
            type: "chat",
            message: {
              id: chatMsg.id,
              userId: client.userId,
              userName: client.userName || "Anonymous",
              userImage: client.userImage,
              message: message.message,
              createdAt: chatMsg.createdAt?.toISOString(),
            },
          };

          connectedClients.forEach((c) => {
            if (c.ws.readyState === WebSocket.OPEN) {
              c.ws.send(JSON.stringify(broadcastMessage));
            }
          });
        }
      } catch (error) {
        console.error("WebSocket message error:", error);
      }
    });

    ws.on("close", () => {
      connectedClients.delete(client);
      broadcastOnlineCount();
    });
  });

  function broadcastOnlineCount() {
    const count = connectedClients.size;
    const message = JSON.stringify({ type: "online_count", count });
    
    connectedClients.forEach((client) => {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(message);
      }
    });
  }

  return httpServer;
}
