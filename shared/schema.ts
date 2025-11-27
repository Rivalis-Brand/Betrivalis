import { sql, relations } from "drizzle-orm";
import {
  pgTable,
  text,
  varchar,
  timestamp,
  decimal,
  integer,
  boolean,
  jsonb,
  index,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)]
);

// Users table with Replit Auth integration
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  walletAddress: varchar("wallet_address"),
  balance: decimal("balance", { precision: 18, scale: 8 }).default("0"),
  totalWagered: decimal("total_wagered", { precision: 18, scale: 8 }).default("0"),
  totalWon: decimal("total_won", { precision: 18, scale: 8 }).default("0"),
  winCount: integer("win_count").default(0),
  lossCount: integer("loss_count").default(0),
  isAdmin: boolean("is_admin").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Sports events table
export const sportsEvents = pgTable("sports_events", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sport: varchar("sport").notNull(), // NFL, NBA, SOCCER, etc.
  league: varchar("league").notNull(),
  homeTeam: varchar("home_team").notNull(),
  awayTeam: varchar("away_team").notNull(),
  homeOdds: decimal("home_odds", { precision: 8, scale: 2 }).notNull(),
  awayOdds: decimal("away_odds", { precision: 8, scale: 2 }).notNull(),
  drawOdds: decimal("draw_odds", { precision: 8, scale: 2 }),
  spreadHome: decimal("spread_home", { precision: 5, scale: 1 }),
  spreadAway: decimal("spread_away", { precision: 5, scale: 1 }),
  overUnder: decimal("over_under", { precision: 5, scale: 1 }),
  startTime: timestamp("start_time").notNull(),
  status: varchar("status").default("upcoming"), // upcoming, live, completed, cancelled
  homeScore: integer("home_score"),
  awayScore: integer("away_score"),
  result: varchar("result"), // home, away, draw
  totalPool: decimal("total_pool", { precision: 18, scale: 8 }).default("0"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Wagers/Bets table
export const wagers = pgTable("wagers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  eventId: varchar("event_id").notNull().references(() => sportsEvents.id),
  betType: varchar("bet_type").notNull(), // moneyline, spread, over_under
  selection: varchar("selection").notNull(), // home, away, draw, over, under
  odds: decimal("odds", { precision: 8, scale: 2 }).notNull(),
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  potentialPayout: decimal("potential_payout", { precision: 18, scale: 8 }).notNull(),
  status: varchar("status").default("pending"), // pending, won, lost, cancelled, refunded
  settledAt: timestamp("settled_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Transactions table for crypto deposits, withdrawals, rewards
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  type: varchar("type").notNull(), // deposit, withdrawal, wager, payout, reward_ad, reward_offerwall
  amount: decimal("amount", { precision: 18, scale: 8 }).notNull(),
  txHash: varchar("tx_hash"),
  status: varchar("status").default("pending"), // pending, completed, failed
  description: varchar("description"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Chat messages table
export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  message: text("message").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Offerwall tasks table
export const offerwallTasks = pgTable("offerwall_tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: varchar("title").notNull(),
  description: text("description").notNull(),
  reward: decimal("reward", { precision: 18, scale: 8 }).notNull(),
  provider: varchar("provider").notNull(),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

// User task completions
export const taskCompletions = pgTable("task_completions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  taskId: varchar("task_id").notNull().references(() => offerwallTasks.id),
  status: varchar("status").default("pending"), // pending, verified, completed, rejected
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// House games results
export const houseGameResults = pgTable("house_game_results", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  gameType: varchar("game_type").notNull(), // blackjack, mines, dragontower
  betAmount: decimal("bet_amount", { precision: 18, scale: 8 }).notNull(),
  multiplier: decimal("multiplier", { precision: 8, scale: 2 }).notNull(),
  winAmount: decimal("win_amount", { precision: 18, scale: 8 }).notNull(),
  result: varchar("result").notNull(), // win, loss
  gameData: jsonb("game_data"), // stores game state/details
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  wagers: many(wagers),
  transactions: many(transactions),
  chatMessages: many(chatMessages),
  taskCompletions: many(taskCompletions),
}));

export const sportsEventsRelations = relations(sportsEvents, ({ many }) => ({
  wagers: many(wagers),
}));

export const wagersRelations = relations(wagers, ({ one }) => ({
  user: one(users, {
    fields: [wagers.userId],
    references: [users.id],
  }),
  event: one(sportsEvents, {
    fields: [wagers.eventId],
    references: [sportsEvents.id],
  }),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const chatMessagesRelations = relations(chatMessages, ({ one }) => ({
  user: one(users, {
    fields: [chatMessages.userId],
    references: [users.id],
  }),
}));

export const offerwallTasksRelations = relations(offerwallTasks, ({ many }) => ({
  completions: many(taskCompletions),
}));

export const taskCompletionsRelations = relations(taskCompletions, ({ one }) => ({
  user: one(users, {
    fields: [taskCompletions.userId],
    references: [users.id],
  }),
  task: one(offerwallTasks, {
    fields: [taskCompletions.taskId],
    references: [offerwallTasks.id],
  }),
}));

export const houseGameResultsRelations = relations(houseGameResults, ({ one }) => ({
  user: one(users, {
    fields: [houseGameResults.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertSportsEventSchema = createInsertSchema(sportsEvents).omit({
  id: true,
  createdAt: true,
});

export const insertWagerSchema = createInsertSchema(wagers).omit({
  id: true,
  createdAt: true,
  settledAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  createdAt: true,
});

export const insertOfferwallTaskSchema = createInsertSchema(offerwallTasks).omit({
  id: true,
  createdAt: true,
});

export const insertTaskCompletionSchema = createInsertSchema(taskCompletions).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type SportsEvent = typeof sportsEvents.$inferSelect;
export type InsertSportsEvent = z.infer<typeof insertSportsEventSchema>;

export type Wager = typeof wagers.$inferSelect;
export type InsertWager = z.infer<typeof insertWagerSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type ChatMessage = typeof chatMessages.$inferSelect;
export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;

export type OfferwallTask = typeof offerwallTasks.$inferSelect;
export type InsertOfferwallTask = z.infer<typeof insertOfferwallTaskSchema>;

export type TaskCompletion = typeof taskCompletions.$inferSelect;
export type InsertTaskCompletion = z.infer<typeof insertTaskCompletionSchema>;

export const insertHouseGameResultSchema = createInsertSchema(houseGameResults).omit({
  id: true,
  createdAt: true,
});

export type HouseGameResult = typeof houseGameResults.$inferSelect;
export type InsertHouseGameResult = z.infer<typeof insertHouseGameResultSchema>;
