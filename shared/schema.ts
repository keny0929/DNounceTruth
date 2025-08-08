import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table.
// (IMPORTANT) This table is mandatory for Replit Auth, don't drop it.
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  displayName: varchar("display_name"),
  bio: text("bio"),
  location: varchar("location"),
  preferredContactMethod: varchar("preferred_contact_method").default('platform'),
  profileImageUrl: varchar("profile_image_url"),
  // Badge system for voter quality moderation
  lowQualityBadgeCount: integer("low_quality_badge_count").default(0),
  permanentBadges: text("permanent_badges").array().$default(() => []), // JSON array of permanent badges
  // 4-Role Rating System - Users can have different ratings for different roles across cases
  plaintiffRating: decimal("plaintiff_rating", { precision: 3, scale: 1 }).default('0.0'), // Rating as case submitter
  communityMemberRating: decimal("community_member_rating", { precision: 3, scale: 1 }).default('0.0'), // Rating for community participation
  voterRating: decimal("voter_rating", { precision: 3, scale: 1 }).default('0.0'), // Rating for voting quality
  defendantRating: decimal("defendant_rating", { precision: 3, scale: 1 }).default('0.0'), // Rating when being a defendant
  // Role participation counts for rating calculations
  plaintiffCaseCount: integer("plaintiff_case_count").default(0),
  communityMemberActionCount: integer("community_member_action_count").default(0),
  voterActionCount: integer("voter_action_count").default(0),
  defendantCaseCount: integer("defendant_case_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const defendants: any = pgTable("defendants", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  title: varchar("title"),
  organization: varchar("organization"),
  department: varchar("department"),
  location: varchar("location"),
  email: varchar("email"),
  phone: varchar("phone"),
  profileImageUrl: varchar("profile_image_url"),
  // Deduplication fields
  normalizedName: varchar("normalized_name").notNull(), // Lowercase, no spaces
  normalizedEmail: varchar("normalized_email"), // Lowercase
  normalizedPhone: varchar("normalized_phone"), // Numbers only
  normalizedOrganization: varchar("normalized_organization"), // Lowercase, no spaces
  // Legacy scoring fields
  dnounceScore: decimal("dnounce_score", { precision: 3, scale: 1 }).default('0.0'),
  totalCases: integer("total_cases").default(0),
  evidenceBasedCases: integer("evidence_based_cases").default(0),
  opinionBasedCases: integer("opinion_based_cases").default(0),
  // Verification status
  isVerified: boolean("is_verified").default(false),
  verificationMethod: varchar("verification_method"), // "email", "phone", "manual", etc.
  verifiedAt: timestamp("verified_at"),
  // Merge tracking
  mergedIntoId: varchar("merged_into_id"),
  mergedAt: timestamp("merged_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const cases = pgTable("cases", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  defendantId: varchar("defendant_id").notNull().references(() => defendants.id),
  submitterId: varchar("submitter_id").references(() => users.id),
  title: varchar("title").notNull(),
  summary: text("summary").notNull(),
  relationshipType: varchar("relationship_type").notNull(),
  isEvidenceBased: boolean("is_evidence_based").default(false),
  isAnonymous: boolean("is_anonymous").default(false),
  verificationStatus: varchar("verification_status").default('pending'), // pending, verified, rejected
  publishedAt: timestamp("published_at"),
  verificationDeadline: timestamp("verification_deadline"),
  preNotificationSent: boolean("pre_notification_sent").default(false),
  defendantNotified: boolean("defendant_notified").default(false),
  aiVerificationScore: decimal("ai_verification_score", { precision: 5, scale: 2 }),
  commentCount: integer("comment_count").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const evidence = pgTable("evidence", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  fileName: varchar("file_name").notNull(),
  fileType: varchar("file_type").notNull(),
  fileSize: integer("file_size").notNull(),
  fileUrl: varchar("file_url").notNull(),
  aiVerificationStatus: varchar("ai_verification_status").default('pending'), // pending, verified, failed
  aiConfidenceScore: decimal("ai_confidence_score", { precision: 5, scale: 2 }),
  metadata: jsonb("metadata"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const comments = pgTable("comments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  userId: varchar("user_id").references(() => users.id),
  content: text("content").notNull(),
  threadType: varchar("thread_type").notNull().default('general'), // 'pinned_debate', 'voter_reasoning', 'general'
  authorType: varchar("author_type").notNull().default('community'), // 'plaintiff', 'defendant', 'community', 'voter'
  voterDecision: varchar("voter_decision"), // 'keep', 'drop' - only for voter comments
  isAnonymous: boolean("is_anonymous").default(false), // Voters can choose anonymity for their reasoning posts
  isDefendantResponse: boolean("is_defendant_response").default(false),
  isPinned: boolean("is_pinned").default(false),
  isLocked: boolean("is_locked").default(false), // Lock pinned debate during voting
  parentCommentId: varchar("parent_comment_id"),
  upvotes: integer("upvotes").default(0),
  downvotes: integer("downvotes").default(0),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Vote requests table for cases
export const voteRequests = pgTable("vote_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  caseId: varchar("case_id").notNull().references(() => cases.id),
  requestedByUserId: varchar("requested_by_user_id").notNull().references(() => users.id),
  requestType: varchar("request_type").notNull().default('dismiss_case'), // 'dismiss_case'
  description: text("description"),
  status: varchar("status").notNull().default('active'), // 'active', 'passed', 'failed', 'expired'
  votesFor: integer("votes_for").default(0),
  votesAgainst: integer("votes_against").default(0),
  minimumVotesRequired: integer("minimum_votes_required").default(9),
  expiresAt: timestamp("expires_at").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Individual votes on vote requests (Voters can choose anonymity)
export const votes = pgTable("votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  voteRequestId: varchar("vote_request_id").notNull().references(() => voteRequests.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteType: varchar("vote_type").notNull(), // 'for', 'against'
  reasoning: text("reasoning"), // Optional explanation for the vote (highly recommended but not required)
  isAnonymous: boolean("is_anonymous").default(false), // Voters can choose to remain anonymous
  createdAt: timestamp("created_at").defaultNow(),
});

// Comment votes (separate from vote requests)
export const commentVotes = pgTable("comment_votes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  commentId: varchar("comment_id").notNull().references(() => comments.id),
  userId: varchar("user_id").notNull().references(() => users.id),
  voteType: varchar("vote_type").notNull(), // 'up', 'down'
  createdAt: timestamp("created_at").defaultNow(),
});

// Badge reports for voter quality moderation
export const badgeReports = pgTable("badge_reports", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  targetUserId: varchar("target_user_id").notNull().references(() => users.id),
  reporterId: varchar("reporter_user_id").notNull().references(() => users.id),
  reportType: varchar("report_type").notNull(), // '5_downvote', '33_percent_trigger'
  targetCommentId: varchar("target_comment_id").references(() => comments.id),
  voterCount: integer("voter_count"), // For 33% trigger calculations
  publicVotesFor: integer("public_votes_for").default(0),
  publicVotesAgainst: integer("public_votes_against").default(0),
  status: varchar("status").notNull().default('pending'), // 'pending', 'approved', 'rejected', 'auto_applied'
  badgeApplied: boolean("badge_applied").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const locations = pgTable("locations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  city: varchar("city").notNull(),
  state: varchar("state").notNull(),
  neighborhood: varchar("neighborhood"),
  fullLocation: varchar("full_location").notNull(),
});

// Relations
export const defendantsRelations = relations(defendants, ({ many }) => ({
  cases: many(cases),
}));

export const casesRelations = relations(cases, ({ one, many }) => ({
  defendant: one(defendants, {
    fields: [cases.defendantId],
    references: [defendants.id],
  }),
  submitter: one(users, {
    fields: [cases.submitterId],
    references: [users.id],
  }),
  evidence: many(evidence),
  comments: many(comments),
}));

export const evidenceRelations = relations(evidence, ({ one }) => ({
  case: one(cases, {
    fields: [evidence.caseId],
    references: [cases.id],
  }),
}));

export const commentsRelations = relations(comments, ({ one, many }) => ({
  case: one(cases, {
    fields: [comments.caseId],
    references: [cases.id],
  }),
  user: one(users, {
    fields: [comments.userId],
    references: [users.id],
  }),
  parent: one(comments, {
    fields: [comments.parentCommentId],
    references: [comments.id],
  }),
  replies: many(comments),
  commentVotes: many(commentVotes),
}));

export const voteRequestsRelations = relations(voteRequests, ({ one, many }) => ({
  case: one(cases, {
    fields: [voteRequests.caseId],
    references: [cases.id],
  }),
  requestedBy: one(users, {
    fields: [voteRequests.requestedByUserId],
    references: [users.id],
  }),
  votes: many(votes),
}));

export const votesRelations = relations(votes, ({ one }) => ({
  voteRequest: one(voteRequests, {
    fields: [votes.voteRequestId],
    references: [voteRequests.id],
  }),
  user: one(users, {
    fields: [votes.userId],
    references: [users.id],
  }),
}));

export const commentVotesRelations = relations(commentVotes, ({ one }) => ({
  comment: one(comments, {
    fields: [commentVotes.commentId],
    references: [comments.id],
  }),
  user: one(users, {
    fields: [commentVotes.userId],
    references: [users.id],
  }),
}));

export const usersRelations = relations(users, ({ many }) => ({
  submittedCases: many(cases),
  comments: many(comments),
  voteRequests: many(voteRequests),
  votes: many(votes),
  commentVotes: many(commentVotes),
}));

// Zod schemas
export const insertDefendantSchema = createInsertSchema(defendants).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  dnounceScore: true,
  totalCases: true,
  evidenceBasedCases: true,
  opinionBasedCases: true,
});

export const insertCaseSchema = createInsertSchema(cases).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  verificationStatus: true,
  publishedAt: true,
  verificationDeadline: true,
  preNotificationSent: true,
  defendantNotified: true,
  aiVerificationScore: true,
  commentCount: true,
});

export const insertEvidenceSchema = createInsertSchema(evidence).omit({
  id: true,
  createdAt: true,
  aiVerificationStatus: true,
  aiConfidenceScore: true,
});

export const insertCommentSchema = createInsertSchema(comments).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  upvotes: true,
  downvotes: true,
});

export const insertVoteRequestSchema = createInsertSchema(voteRequests).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  votesFor: true,
  votesAgainst: true,
  status: true,
});

export const insertVoteSchema = createInsertSchema(votes).omit({
  id: true,
  createdAt: true,
});

export const insertCommentVoteSchema = createInsertSchema(commentVotes).omit({
  id: true,
  createdAt: true,
});

export const insertLocationSchema = createInsertSchema(locations).omit({
  id: true,
});

export const insertBadgeReportSchema = createInsertSchema(badgeReports).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  publicVotesFor: true,
  publicVotesAgainst: true,
  status: true,
  badgeApplied: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type Defendant = typeof defendants.$inferSelect;
export type InsertDefendant = z.infer<typeof insertDefendantSchema>;
export type Case = typeof cases.$inferSelect;
export type InsertCase = z.infer<typeof insertCaseSchema>;
export type Evidence = typeof evidence.$inferSelect;
export type InsertEvidence = z.infer<typeof insertEvidenceSchema>;
export type Comment = typeof comments.$inferSelect;
export type InsertComment = z.infer<typeof insertCommentSchema>;
export type VoteRequest = typeof voteRequests.$inferSelect;
export type InsertVoteRequest = z.infer<typeof insertVoteRequestSchema>;
export type Vote = typeof votes.$inferSelect;
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type CommentVote = typeof commentVotes.$inferSelect;
export type InsertCommentVote = z.infer<typeof insertCommentVoteSchema>;
export type Location = typeof locations.$inferSelect;
export type InsertLocation = z.infer<typeof insertLocationSchema>;
export type BadgeReport = typeof badgeReports.$inferSelect;
export type InsertBadgeReport = z.infer<typeof insertBadgeReportSchema>;
