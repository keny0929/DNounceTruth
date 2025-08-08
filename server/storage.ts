import {
  users,
  defendants,
  cases,
  evidence,
  comments,
  locations,
  voteRequests,
  votes,
  commentVotes,
  type User,
  type UpsertUser,
  type Defendant,
  type InsertDefendant,
  type Case,
  type InsertCase,
  type Evidence,
  type InsertEvidence,
  type Comment,
  type InsertComment,
  type VoteRequest,
  type InsertVoteRequest,
  type Vote,
  type InsertVote,
  type CommentVote,
  type InsertCommentVote,
  type Location,
  type InsertLocation,
} from "@shared/schema";
import { db } from "./db";
import { eq, like, desc, asc, sql, and, or } from "drizzle-orm";

// Interface for storage operations
export interface IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserProfile(userId: string, profileData: Partial<User>): Promise<User>;
  updateUserRating(userId: string, role: 'plaintiff' | 'community_member' | 'voter' | 'defendant', newRating: number): Promise<User>;
  getCasesReceivedByUser(userId: string): Promise<Case[]>;
  
  // Defendant operations
  getDefendant(id: string): Promise<Defendant | undefined>;
  getDefendantByEmail(email: string): Promise<Defendant | undefined>;
  createDefendant(defendant: InsertDefendant): Promise<Defendant>;
  searchDefendants(params: {
    name?: string;
    location?: string;
    relationshipType?: string;
    limit?: number;
    offset?: number;
  }): Promise<Defendant[]>;
  updateDefendantStats(defendantId: string): Promise<void>;
  
  // Case operations
  getCase(id: string): Promise<Case | undefined>;
  getCasesByDefendant(defendantId: string): Promise<Case[]>;
  getCasesBySubmitter(submitterId: string): Promise<Case[]>;
  createCase(caseData: InsertCase): Promise<Case>;
  updateCaseVerificationStatus(caseId: string, status: string, isEvidenceBased: boolean): Promise<Case>;
  getCasesPendingVerification(): Promise<Case[]>;
  getCasesPendingPreNotification(): Promise<Case[]>;
  publishCase(caseId: string): Promise<Case>;
  
  // Evidence operations
  createEvidence(evidenceData: InsertEvidence): Promise<Evidence>;
  getEvidenceByCase(caseId: string): Promise<Evidence[]>;
  updateEvidenceVerification(evidenceId: string, status: string, confidenceScore: number): Promise<Evidence>;
  
  // Comment operations
  createComment(comment: InsertComment): Promise<Comment>;
  getCommentsByCase(caseId: string): Promise<Comment[]>;
  getPinnedDebateThread(caseId: string): Promise<Comment[]>;
  getVoterReasoningComments(caseId: string): Promise<Comment[]>;
  getGeneralComments(caseId: string): Promise<Comment[]>;
  updateCommentVotes(commentId: string): Promise<Comment>;
  lockPinnedDebate(caseId: string): Promise<void>;
  unlockPinnedDebate(caseId: string): Promise<void>;
  
  // Comment voting operations
  createCommentVote(vote: InsertCommentVote): Promise<CommentVote>;
  getUserCommentVote(commentId: string, userId: string): Promise<CommentVote | undefined>;
  deleteCommentVote(commentId: string, userId: string): Promise<void>;
  
  // Vote request operations
  createVoteRequest(voteRequest: InsertVoteRequest): Promise<VoteRequest>;
  getActiveVoteRequestsByCase(caseId: string): Promise<VoteRequest[]>;
  getVoteRequest(id: string): Promise<VoteRequest | undefined>;
  updateVoteRequestCounts(voteRequestId: string): Promise<VoteRequest>;
  closeVoteRequest(voteRequestId: string, status: 'passed' | 'failed' | 'expired'): Promise<VoteRequest>;
  
  // Vote operations (NON-ANONYMOUS)
  createVote(vote: InsertVote): Promise<Vote>;
  getUserVoteOnRequest(voteRequestId: string, userId: string): Promise<Vote | undefined>;
  deleteVote(voteRequestId: string, userId: string): Promise<void>;
  getPublicVotesByRequest(voteRequestId: string): Promise<(Vote & { user: User })[]>;
  
  // Location operations
  createLocation(location: InsertLocation): Promise<Location>;
  searchLocations(query: string): Promise<Location[]>;
  getCitiesByState(state: string): Promise<Location[]>;
  getNeighborhoodsByCity(city: string, state: string): Promise<Location[]>;
}

export class DatabaseStorage implements IStorage {
  // User operations (IMPORTANT: mandatory for Replit Auth)
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserProfile(userId: string, profileData: Partial<User>): Promise<User> {
    const [updatedUser] = await db
      .update(users)
      .set({
        ...profileData,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }

  async updateUserRating(userId: string, role: 'plaintiff' | 'community_member' | 'voter' | 'defendant', newRating: number): Promise<User> {
    const updates: any = { updatedAt: new Date() };
    
    switch (role) {
      case 'plaintiff':
        updates.plaintiffRating = newRating.toString();
        updates.plaintiffCaseCount = sql`plaintiff_case_count + 1`;
        break;
      case 'community_member':
        updates.communityMemberRating = newRating.toString();
        updates.communityMemberActionCount = sql`community_member_action_count + 1`;
        break;
      case 'voter':
        updates.voterRating = newRating.toString();
        updates.voterActionCount = sql`voter_action_count + 1`;
        break;
      case 'defendant':
        updates.defendantRating = newRating.toString();
        updates.defendantCaseCount = sql`defendant_case_count + 1`;
        break;
    }

    const [updatedUser] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, userId))
      .returning();
    
    return updatedUser;
  }

  // Get cases where user is the defendant (by matching defendant email with user email)
  async getCasesReceivedByUser(userId: string): Promise<Case[]> {
    try {
      const user = await this.getUser(userId);
      if (!user?.email) return [];

      const result = await db
        .select({
          id: cases.id,
          title: cases.title,
          summary: cases.summary,
          relationshipType: cases.relationshipType,
          isEvidenceBased: cases.isEvidenceBased,
          verificationStatus: cases.verificationStatus,
          publishedAt: cases.publishedAt,
          commentCount: cases.commentCount,
          defendantId: cases.defendantId,
          submitterId: cases.submitterId,
          createdAt: cases.createdAt,
          updatedAt: cases.updatedAt,
          isAnonymous: cases.isAnonymous,
          aiVerificationScore: cases.aiVerificationScore,
          verificationDeadline: cases.verificationDeadline,
          preNotificationSent: cases.preNotificationSent,
          defendantNotified: cases.defendantNotified
        })
        .from(cases)
        .innerJoin(defendants, eq(cases.defendantId, defendants.id))
        .where(and(
          eq(defendants.email, user.email),
          eq(cases.verificationStatus, 'verified')
        ))
        .orderBy(desc(cases.publishedAt));

      return result;
    } catch (error) {
      console.error("Error in getCasesReceivedByUser:", error);
      return [];
    }
  }

  // Defendant operations
  async getDefendant(id: string): Promise<Defendant | undefined> {
    const [defendant] = await db.select().from(defendants).where(eq(defendants.id, id));
    return defendant;
  }

  async getDefendantByEmail(email: string): Promise<Defendant | undefined> {
    const [defendant] = await db.select().from(defendants).where(eq(defendants.email, email));
    return defendant;
  }

  async createDefendant(defendant: InsertDefendant): Promise<Defendant> {
    const [newDefendant] = await db
      .insert(defendants)
      .values(defendant)
      .returning();
    return newDefendant;
  }

  async searchDefendants(params: {
    name?: string;
    location?: string;
    relationshipType?: string;
    limit?: number;
    offset?: number;
  }): Promise<Defendant[]> {
    let query = db.select().from(defendants);
    
    const conditions = [];
    if (params.name) {
      conditions.push(like(defendants.name, `%${params.name}%`));
    }
    if (params.location) {
      conditions.push(like(defendants.location, `%${params.location}%`));
    }
    
    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }
    
    query = query.orderBy(desc(defendants.totalCases));
    
    if (params.limit) {
      query = query.limit(params.limit);
    }
    if (params.offset) {
      query = query.offset(params.offset);
    }
    
    return query;
  }

  async updateDefendantStats(defendantId: string): Promise<void> {
    const caseStats = await db
      .select({
        totalCases: sql<number>`count(*)`,
        evidenceBasedCases: sql<number>`count(*) filter (where is_evidence_based = true)`,
        opinionBasedCases: sql<number>`count(*) filter (where is_evidence_based = false)`,
        avgScore: sql<number>`avg(CASE WHEN ai_verification_score IS NOT NULL THEN ai_verification_score ELSE 0 END)`,
      })
      .from(cases)
      .where(and(eq(cases.defendantId, defendantId), eq(cases.verificationStatus, 'verified')));

    const stats = caseStats[0];
    const dnounceScore = stats.avgScore ? (10 - (stats.avgScore / 20)).toFixed(1) : '0.0';

    await db
      .update(defendants)
      .set({
        totalCases: stats.totalCases,
        evidenceBasedCases: stats.evidenceBasedCases,
        opinionBasedCases: stats.opinionBasedCases,
        dnounceScore: dnounceScore,
        updatedAt: new Date(),
      })
      .where(eq(defendants.id, defendantId));
  }

  // Case operations
  async getCase(id: string): Promise<Case | undefined> {
    const [caseData] = await db.select().from(cases).where(eq(cases.id, id));
    return caseData;
  }

  async getCasesByDefendant(defendantId: string): Promise<Case[]> {
    return db
      .select()
      .from(cases)
      .where(and(eq(cases.defendantId, defendantId), eq(cases.verificationStatus, 'verified')))
      .orderBy(desc(cases.publishedAt));
  }

  async getCasesBySubmitter(submitterId: string): Promise<Case[]> {
    return db
      .select()
      .from(cases)
      .where(eq(cases.submitterId, submitterId))
      .orderBy(desc(cases.createdAt));
  }

  async createCase(caseData: InsertCase): Promise<Case> {
    const verificationDeadline = new Date();
    verificationDeadline.setHours(verificationDeadline.getHours() + 72);

    const [newCase] = await db
      .insert(cases)
      .values({
        ...caseData,
        verificationDeadline,
      })
      .returning();
    return newCase;
  }

  async updateCaseVerificationStatus(caseId: string, status: string, isEvidenceBased: boolean): Promise<Case> {
    const [updatedCase] = await db
      .update(cases)
      .set({
        verificationStatus: status,
        isEvidenceBased,
        updatedAt: new Date(),
      })
      .where(eq(cases.id, caseId))
      .returning();
    return updatedCase;
  }

  async getCasesPendingVerification(): Promise<Case[]> {
    return db
      .select()
      .from(cases)
      .where(and(
        eq(cases.verificationStatus, 'pending'),
        sql`verification_deadline <= NOW()`
      ));
  }

  async getCasesPendingPreNotification(): Promise<Case[]> {
    const twentyFourHoursFromNow = new Date();
    twentyFourHoursFromNow.setHours(twentyFourHoursFromNow.getHours() + 24);

    return db
      .select()
      .from(cases)
      .where(and(
        eq(cases.verificationStatus, 'verified'),
        eq(cases.preNotificationSent, false),
        sql`verification_deadline <= ${twentyFourHoursFromNow}`
      ));
  }

  async publishCase(caseId: string): Promise<Case> {
    const [publishedCase] = await db
      .update(cases)
      .set({
        publishedAt: new Date(),
        defendantNotified: true,
        updatedAt: new Date(),
      })
      .where(eq(cases.id, caseId))
      .returning();
    return publishedCase;
  }

  // Evidence operations
  async createEvidence(evidenceData: InsertEvidence): Promise<Evidence> {
    const [newEvidence] = await db
      .insert(evidence)
      .values(evidenceData)
      .returning();
    return newEvidence;
  }

  async getEvidenceByCase(caseId: string): Promise<Evidence[]> {
    return db
      .select()
      .from(evidence)
      .where(eq(evidence.caseId, caseId))
      .orderBy(asc(evidence.createdAt));
  }

  async updateEvidenceVerification(evidenceId: string, status: string, confidenceScore: number): Promise<Evidence> {
    const [updatedEvidence] = await db
      .update(evidence)
      .set({
        aiVerificationStatus: status,
        aiConfidenceScore: confidenceScore.toString(),
      })
      .where(eq(evidence.id, evidenceId))
      .returning();
    return updatedEvidence;
  }

  // Comment operations
  async createComment(comment: InsertComment): Promise<Comment> {
    const [newComment] = await db
      .insert(comments)
      .values(comment)
      .returning();

    // Update comment count for the case
    await db
      .update(cases)
      .set({
        commentCount: sql`comment_count + 1`,
        updatedAt: new Date(),
      })
      .where(eq(cases.id, comment.caseId));

    return newComment;
  }

  async getCommentsByCase(caseId: string): Promise<Comment[]> {
    return db
      .select()
      .from(comments)
      .where(eq(comments.caseId, caseId))
      .orderBy(desc(comments.createdAt));
  }

  async getPinnedDebateThread(caseId: string): Promise<Comment[]> {
    return db
      .select()
      .from(comments)
      .where(and(
        eq(comments.caseId, caseId),
        eq(comments.threadType, 'pinned_debate')
      ))
      .orderBy(asc(comments.createdAt));
  }

  async getGeneralComments(caseId: string): Promise<Comment[]> {
    return db
      .select()
      .from(comments)
      .where(and(
        eq(comments.caseId, caseId),
        eq(comments.threadType, 'general')
      ))
      .orderBy(desc(comments.createdAt));
  }

  async updateCommentVotes(commentId: string): Promise<Comment> {
    // Get vote counts
    const upvoteCount = await db
      .select({ count: sql`count(*)` })
      .from(commentVotes)
      .where(and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.voteType, 'up')
      ));

    const downvoteCount = await db
      .select({ count: sql`count(*)` })
      .from(commentVotes)
      .where(and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.voteType, 'down')
      ));

    const [updatedComment] = await db
      .update(comments)
      .set({
        upvotes: Number(upvoteCount[0].count),
        downvotes: Number(downvoteCount[0].count),
        updatedAt: new Date(),
      })
      .where(eq(comments.id, commentId))
      .returning();

    return updatedComment;
  }

  async getVoterReasoningComments(caseId: string): Promise<Comment[]> {
    return db
      .select()
      .from(comments)
      .where(and(
        eq(comments.caseId, caseId),
        eq(comments.threadType, 'voter_reasoning')
      ))
      .orderBy(asc(comments.createdAt));
  }

  async lockPinnedDebate(caseId: string): Promise<void> {
    await db
      .update(comments)
      .set({ isLocked: true })
      .where(and(
        eq(comments.caseId, caseId),
        eq(comments.threadType, 'pinned_debate')
      ));
  }

  async unlockPinnedDebate(caseId: string): Promise<void> {
    await db
      .update(comments)
      .set({ isLocked: false })
      .where(and(
        eq(comments.caseId, caseId),
        eq(comments.threadType, 'pinned_debate')
      ));
  }

  // Comment voting operations
  async createCommentVote(vote: InsertCommentVote): Promise<CommentVote> {
    const [newVote] = await db
      .insert(commentVotes)
      .values(vote)
      .returning();

    // Update comment vote counts
    await this.updateCommentVotes(vote.commentId);

    return newVote;
  }

  async getUserCommentVote(commentId: string, userId: string): Promise<CommentVote | undefined> {
    const [vote] = await db
      .select()
      .from(commentVotes)
      .where(and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.userId, userId)
      ));
    return vote;
  }

  async deleteCommentVote(commentId: string, userId: string): Promise<void> {
    await db
      .delete(commentVotes)
      .where(and(
        eq(commentVotes.commentId, commentId),
        eq(commentVotes.userId, userId)
      ));

    // Update comment vote counts
    await this.updateCommentVotes(commentId);
  }

  // Vote request operations
  async createVoteRequest(voteRequest: InsertVoteRequest): Promise<VoteRequest> {
    const [newVoteRequest] = await db
      .insert(voteRequests)
      .values(voteRequest)
      .returning();
    return newVoteRequest;
  }

  async getActiveVoteRequestsByCase(caseId: string): Promise<VoteRequest[]> {
    return db
      .select()
      .from(voteRequests)
      .where(and(
        eq(voteRequests.caseId, caseId),
        eq(voteRequests.status, 'active'),
        sql`expires_at > NOW()`
      ))
      .orderBy(desc(voteRequests.createdAt));
  }

  async getVoteRequest(id: string): Promise<VoteRequest | undefined> {
    const [voteRequest] = await db
      .select()
      .from(voteRequests)
      .where(eq(voteRequests.id, id));
    return voteRequest;
  }

  async updateVoteRequestCounts(voteRequestId: string): Promise<VoteRequest> {
    // Get vote counts
    const forCount = await db
      .select({ count: sql`count(*)` })
      .from(votes)
      .where(and(
        eq(votes.voteRequestId, voteRequestId),
        eq(votes.voteType, 'for')
      ));

    const againstCount = await db
      .select({ count: sql`count(*)` })
      .from(votes)
      .where(and(
        eq(votes.voteRequestId, voteRequestId),
        eq(votes.voteType, 'against')
      ));

    const [updatedVoteRequest] = await db
      .update(voteRequests)
      .set({
        votesFor: Number(forCount[0].count),
        votesAgainst: Number(againstCount[0].count),
        updatedAt: new Date(),
      })
      .where(eq(voteRequests.id, voteRequestId))
      .returning();

    return updatedVoteRequest;
  }

  async closeVoteRequest(voteRequestId: string, status: 'passed' | 'failed' | 'expired'): Promise<VoteRequest> {
    const [closedVoteRequest] = await db
      .update(voteRequests)
      .set({
        status,
        updatedAt: new Date(),
      })
      .where(eq(voteRequests.id, voteRequestId))
      .returning();
    return closedVoteRequest;
  }

  // Vote operations
  async createVote(vote: InsertVote): Promise<Vote> {
    const [newVote] = await db
      .insert(votes)
      .values(vote)
      .returning();

    // Update vote request counts
    await this.updateVoteRequestCounts(vote.voteRequestId);

    return newVote;
  }

  async getUserVoteOnRequest(voteRequestId: string, userId: string): Promise<Vote | undefined> {
    const [vote] = await db
      .select()
      .from(votes)
      .where(and(
        eq(votes.voteRequestId, voteRequestId),
        eq(votes.userId, userId)
      ));
    return vote;
  }

  async deleteVote(voteRequestId: string, userId: string): Promise<void> {
    await db
      .delete(votes)
      .where(and(
        eq(votes.voteRequestId, voteRequestId),
        eq(votes.userId, userId)
      ));

    // Update vote request counts
    await this.updateVoteRequestCounts(voteRequestId);
  }

  async getPublicVotesByRequest(voteRequestId: string): Promise<(Vote & { user: User })[]> {
    return db
      .select({
        id: votes.id,
        voteRequestId: votes.voteRequestId,
        userId: votes.userId,
        voteType: votes.voteType,
        reasoning: votes.reasoning,
        isAnonymous: votes.isAnonymous,
        createdAt: votes.createdAt,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          profileImageUrl: users.profileImageUrl,
          createdAt: users.createdAt,
          updatedAt: users.updatedAt,
        }
      })
      .from(votes)
      .innerJoin(users, eq(votes.userId, users.id))
      .where(and(
        eq(votes.voteRequestId, voteRequestId),
        eq(votes.isAnonymous, false)
      ))
      .orderBy(desc(votes.createdAt));
  }

  // Location operations
  async createLocation(location: InsertLocation): Promise<Location> {
    const [newLocation] = await db
      .insert(locations)
      .values(location)
      .returning();
    return newLocation;
  }

  async searchLocations(query: string): Promise<Location[]> {
    return db
      .select()
      .from(locations)
      .where(or(
        like(locations.city, `%${query}%`),
        like(locations.neighborhood, `%${query}%`),
        like(locations.fullLocation, `%${query}%`)
      ))
      .limit(10);
  }

  async getCitiesByState(state: string): Promise<Location[]> {
    return db
      .selectDistinct({
        id: locations.id,
        city: locations.city,
        state: locations.state,
        neighborhood: locations.neighborhood,
        fullLocation: locations.fullLocation,
      })
      .from(locations)
      .where(eq(locations.state, state));
  }

  async getNeighborhoodsByCity(city: string, state: string): Promise<Location[]> {
    return db
      .select()
      .from(locations)
      .where(and(
        eq(locations.city, city),
        eq(locations.state, state)
      ));
  }

  // Badge moderation system methods
  async incrementUserLowQualityBadge(userId: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        lowQualityBadgeCount: sql`${users.lowQualityBadgeCount} + 1`,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async addPermanentBadge(userId: string, badge: string): Promise<void> {
    await db
      .update(users)
      .set({ 
        permanentBadges: sql`array_append(${users.permanentBadges}, ${badge})`,
        updatedAt: new Date()
      })
      .where(eq(users.id, userId));
  }

  async createBadgeReport(data: InsertBadgeReport): Promise<BadgeReport> {
    const [report] = await db
      .insert(badgeReports)
      .values({
        id: nanoid(),
        ...data,
        createdAt: new Date(),
        updatedAt: new Date(),
      })
      .returning();
    return report;
  }

  async getBadgeReport(reportId: string): Promise<BadgeReport | undefined> {
    const [report] = await db.select().from(badgeReports).where(eq(badgeReports.id, reportId));
    return report;
  }

  async getBadgeReportsByTarget(targetUserId: string, reportType?: string): Promise<BadgeReport[]> {
    const conditions = [eq(badgeReports.targetUserId, targetUserId)];
    if (reportType) {
      conditions.push(eq(badgeReports.reportType, reportType));
    }
    return db.select().from(badgeReports).where(and(...conditions));
  }

  async getActiveVotersByCase(caseId: string): Promise<Vote[]> {
    return db
      .select()
      .from(votes)
      .leftJoin(voteRequests, eq(votes.voteRequestId, voteRequests.id))
      .where(eq(voteRequests.caseId, caseId));
  }

  async incrementBadgeReportVotes(reportId: string, voteType: 'for' | 'against'): Promise<void> {
    if (voteType === 'for') {
      await db
        .update(badgeReports)
        .set({ publicVotesFor: sql`${badgeReports.publicVotesFor} + 1` })
        .where(eq(badgeReports.id, reportId));
    } else {
      await db
        .update(badgeReports)
        .set({ publicVotesAgainst: sql`${badgeReports.publicVotesAgainst} + 1` })
        .where(eq(badgeReports.id, reportId));
    }
  }

  async updateBadgeReport(reportId: string, status: string, badgeApplied: boolean): Promise<void> {
    await db
      .update(badgeReports)
      .set({ 
        status,
        badgeApplied,
        updatedAt: new Date()
      })
      .where(eq(badgeReports.id, reportId));
  }

  async getComment(commentId: string): Promise<Comment | undefined> {
    const [comment] = await db.select().from(comments).where(eq(comments.id, commentId));
    return comment;
  }
}

export const storage = new DatabaseStorage();
