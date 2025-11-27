import {
  users,
  sportsEvents,
  wagers,
  transactions,
  chatMessages,
  offerwallTasks,
  taskCompletions,
  type User,
  type UpsertUser,
  type SportsEvent,
  type InsertSportsEvent,
  type Wager,
  type InsertWager,
  type Transaction,
  type InsertTransaction,
  type ChatMessage,
  type InsertChatMessage,
  type OfferwallTask,
  type InsertOfferwallTask,
  type TaskCompletion,
  type InsertTaskCompletion,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, sql } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  getUserByWallet(walletAddress: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserBalance(userId: string, amount: string): Promise<void>;
  updateUserWallet(userId: string, walletAddress: string): Promise<void>;
  updateUserStats(userId: string, won: boolean, amount: string): Promise<void>;

  // Sports events operations
  getEvents(): Promise<SportsEvent[]>;
  getEvent(id: string): Promise<SportsEvent | undefined>;
  createEvent(event: InsertSportsEvent): Promise<SportsEvent>;
  updateEvent(id: string, updates: Partial<SportsEvent>): Promise<void>;

  // Wager operations
  getWagers(userId: string): Promise<Wager[]>;
  getWager(id: string): Promise<Wager | undefined>;
  createWager(wager: InsertWager): Promise<Wager>;
  updateWager(id: string, updates: Partial<Wager>): Promise<void>;

  // Transaction operations
  getTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Chat operations
  getChatMessages(limit?: number): Promise<ChatMessage[]>;
  createChatMessage(message: InsertChatMessage): Promise<ChatMessage>;

  // Offerwall operations
  getOfferwallTasks(): Promise<OfferwallTask[]>;
  getTaskCompletion(userId: string, taskId: string): Promise<TaskCompletion | undefined>;
  createTaskCompletion(completion: InsertTaskCompletion): Promise<TaskCompletion>;

  // Stats
  getStats(): Promise<{
    activeWagers: number;
    totalPool: string;
    winnersToday: number;
    liveEvents: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async getAllUsers(): Promise<User[]> {
    return db.select().from(users).orderBy(desc(users.createdAt));
  }

  async getUserByWallet(walletAddress: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.walletAddress, walletAddress));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          email: userData.email,
          firstName: userData.firstName,
          lastName: userData.lastName,
          profileImageUrl: userData.profileImageUrl,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserBalance(userId: string, amount: string): Promise<void> {
    await db
      .update(users)
      .set({
        balance: sql`COALESCE(${users.balance}, '0')::numeric + ${amount}::numeric`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateUserWallet(userId: string, walletAddress: string): Promise<void> {
    await db
      .update(users)
      .set({
        walletAddress,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  async updateUserStats(userId: string, won: boolean, amount: string): Promise<void> {
    if (won) {
      await db
        .update(users)
        .set({
          totalWon: sql`COALESCE(${users.totalWon}, '0')::numeric + ${amount}::numeric`,
          winCount: sql`COALESCE(${users.winCount}, 0) + 1`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    } else {
      await db
        .update(users)
        .set({
          lossCount: sql`COALESCE(${users.lossCount}, 0) + 1`,
          updatedAt: new Date(),
        })
        .where(eq(users.id, userId));
    }
  }

  // Sports events operations
  async getEvents(): Promise<SportsEvent[]> {
    return db
      .select()
      .from(sportsEvents)
      .orderBy(desc(sportsEvents.startTime));
  }

  async getEvent(id: string): Promise<SportsEvent | undefined> {
    const [event] = await db
      .select()
      .from(sportsEvents)
      .where(eq(sportsEvents.id, id));
    return event;
  }

  async createEvent(event: InsertSportsEvent): Promise<SportsEvent> {
    const [created] = await db
      .insert(sportsEvents)
      .values(event)
      .returning();
    return created;
  }

  async updateEvent(id: string, updates: Partial<SportsEvent>): Promise<void> {
    await db
      .update(sportsEvents)
      .set(updates)
      .where(eq(sportsEvents.id, id));
  }

  // Wager operations
  async getWagers(userId: string): Promise<Wager[]> {
    return db
      .select()
      .from(wagers)
      .where(eq(wagers.userId, userId))
      .orderBy(desc(wagers.createdAt));
  }

  async getWager(id: string): Promise<Wager | undefined> {
    const [wager] = await db
      .select()
      .from(wagers)
      .where(eq(wagers.id, id));
    return wager;
  }

  async createWager(wager: InsertWager): Promise<Wager> {
    const [created] = await db
      .insert(wagers)
      .values(wager)
      .returning();
    
    // Update user's total wagered
    await db
      .update(users)
      .set({
        totalWagered: sql`COALESCE(${users.totalWagered}, '0')::numeric + ${wager.amount}::numeric`,
        updatedAt: new Date(),
      })
      .where(eq(users.id, wager.userId));

    // Update event pool
    await db
      .update(sportsEvents)
      .set({
        totalPool: sql`COALESCE(${sportsEvents.totalPool}, '0')::numeric + ${wager.amount}::numeric`,
      })
      .where(eq(sportsEvents.id, wager.eventId));

    return created;
  }

  async updateWager(id: string, updates: Partial<Wager>): Promise<void> {
    await db
      .update(wagers)
      .set(updates)
      .where(eq(wagers.id, id));
  }

  // Transaction operations
  async getTransactions(userId: string): Promise<Transaction[]> {
    return db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.createdAt));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const [created] = await db
      .insert(transactions)
      .values(transaction)
      .returning();
    return created;
  }

  // Chat operations
  async getChatMessages(limit: number = 50): Promise<ChatMessage[]> {
    return db
      .select()
      .from(chatMessages)
      .orderBy(desc(chatMessages.createdAt))
      .limit(limit);
  }

  async createChatMessage(message: InsertChatMessage): Promise<ChatMessage> {
    const [created] = await db
      .insert(chatMessages)
      .values(message)
      .returning();
    return created;
  }

  // Offerwall operations
  async getOfferwallTasks(): Promise<OfferwallTask[]> {
    return db
      .select()
      .from(offerwallTasks)
      .where(eq(offerwallTasks.isActive, true));
  }

  async getTaskCompletion(userId: string, taskId: string): Promise<TaskCompletion | undefined> {
    const [completion] = await db
      .select()
      .from(taskCompletions)
      .where(
        and(
          eq(taskCompletions.userId, userId),
          eq(taskCompletions.taskId, taskId)
        )
      );
    return completion;
  }

  async createTaskCompletion(completion: InsertTaskCompletion): Promise<TaskCompletion> {
    const [created] = await db
      .insert(taskCompletions)
      .values(completion)
      .returning();
    return created;
  }

  // Stats
  async getStats(): Promise<{
    activeWagers: number;
    totalPool: string;
    winnersToday: number;
    liveEvents: number;
  }> {
    const [activeWagersResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(wagers)
      .where(eq(wagers.status, "pending"));

    const [totalPoolResult] = await db
      .select({ sum: sql<string>`COALESCE(sum(${sportsEvents.totalPool}), '0')` })
      .from(sportsEvents);

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const [winnersResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(wagers)
      .where(
        and(
          eq(wagers.status, "won"),
          sql`${wagers.settledAt} >= ${today}`
        )
      );

    const [liveEventsResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(sportsEvents)
      .where(eq(sportsEvents.status, "live"));

    return {
      activeWagers: Number(activeWagersResult?.count || 0),
      totalPool: totalPoolResult?.sum || "0",
      winnersToday: Number(winnersResult?.count || 0),
      liveEvents: Number(liveEventsResult?.count || 0),
    };
  }
}

export const storage = new DatabaseStorage();
