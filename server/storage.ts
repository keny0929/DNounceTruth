import {
  users,
  defendants,
  cases,
  evidence,
  comments,
  locations,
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
}

export const storage = new DatabaseStorage();
