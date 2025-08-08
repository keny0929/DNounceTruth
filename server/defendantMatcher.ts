import { db } from "./db";
import { defendants, cases } from "@shared/schema";
import { eq, or, and, sql } from "drizzle-orm";

/**
 * Defendant Deduplication System
 * 
 * This system prevents multiple profiles for the same person by:
 * 1. Normalizing contact information (email, phone, name)
 * 2. Checking for exact matches on normalized data
 * 3. Finding potential duplicates using fuzzy matching
 * 4. Merging duplicate profiles when confirmed
 */

interface DefendantMatchingData {
  name: string;
  email?: string;
  phone?: string;
  organization?: string;
  title?: string;
  department?: string;
}

interface MatchResult {
  isExactMatch: boolean;
  existingDefendantId?: string;
  potentialMatches: Array<{
    id: string;
    name: string;
    organization?: string;
    confidence: number;
    matchReasons: string[];
  }>;
}

/**
 * Normalize text for comparison
 */
function normalizeText(text: string | null | undefined): string {
  if (!text) return '';
  return text.toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Normalize phone number to digits only
 */
function normalizePhone(phone: string | null | undefined): string {
  if (!phone) return '';
  return phone.replace(/[^0-9]/g, '');
}

/**
 * Normalize email to lowercase
 */
function normalizeEmail(email: string | null | undefined): string {
  if (!email) return '';
  return email.toLowerCase().trim();
}

/**
 * Calculate similarity between two strings using Levenshtein distance
 */
function calculateSimilarity(str1: string, str2: string): number {
  if (!str1 || !str2) return 0;
  
  const matrix = Array(str2.length + 1).fill(null).map(() => Array(str1.length + 1).fill(null));
  
  for (let i = 0; i <= str1.length; i += 1) {
    matrix[0][i] = i;
  }
  
  for (let j = 0; j <= str2.length; j += 1) {
    matrix[j][0] = j;
  }
  
  for (let j = 1; j <= str2.length; j += 1) {
    for (let i = 1; i <= str1.length; i += 1) {
      const indicator = str1[i - 1] === str2[j - 1] ? 0 : 1;
      matrix[j][i] = Math.min(
        matrix[j][i - 1] + 1, // deletion
        matrix[j - 1][i] + 1, // insertion
        matrix[j - 1][i - 1] + indicator, // substitution
      );
    }
  }
  
  const maxLength = Math.max(str1.length, str2.length);
  return maxLength === 0 ? 1 : (maxLength - matrix[str2.length][str1.length]) / maxLength;
}

/**
 * Check for exact matches in the database
 */
async function findExactMatches(data: DefendantMatchingData): Promise<string | null> {
  const normalizedName = normalizeText(data.name);
  const normalizedEmail = normalizeEmail(data.email);
  const normalizedPhone = normalizePhone(data.phone);
  const normalizedOrganization = normalizeText(data.organization);

  // Check for exact email match (most reliable)
  if (normalizedEmail) {
    const emailMatch = await db
      .select({ id: defendants.id })
      .from(defendants)
      .where(
        and(
          eq(defendants.normalizedEmail, normalizedEmail),
          eq(defendants.mergedIntoId, null) // Not merged into another profile
        )
      )
      .limit(1);
    
    if (emailMatch.length > 0) {
      return emailMatch[0].id;
    }
  }

  // Check for exact phone match
  if (normalizedPhone && normalizedPhone.length >= 10) {
    const phoneMatch = await db
      .select({ id: defendants.id })
      .from(defendants)
      .where(
        and(
          eq(defendants.normalizedPhone, normalizedPhone),
          eq(defendants.mergedIntoId, null)
        )
      )
      .limit(1);
    
    if (phoneMatch.length > 0) {
      return phoneMatch[0].id;
    }
  }

  // Check for exact name + organization match
  if (normalizedOrganization) {
    const nameOrgMatch = await db
      .select({ id: defendants.id })
      .from(defendants)
      .where(
        and(
          eq(defendants.normalizedName, normalizedName),
          eq(defendants.normalizedOrganization, normalizedOrganization),
          eq(defendants.mergedIntoId, null)
        )
      )
      .limit(1);
    
    if (nameOrgMatch.length > 0) {
      return nameOrgMatch[0].id;
    }
  }

  return null;
}

/**
 * Find potential duplicate matches using fuzzy matching
 */
async function findPotentialMatches(data: DefendantMatchingData): Promise<Array<{
  id: string;
  name: string;
  organization?: string;
  confidence: number;
  matchReasons: string[];
}>> {
  const normalizedName = normalizeText(data.name);
  const normalizedOrganization = normalizeText(data.organization);

  // Get all active defendants (not merged)
  const allDefendants = await db
    .select({
      id: defendants.id,
      name: defendants.name,
      normalizedName: defendants.normalizedName,
      organization: defendants.organization,
      normalizedOrganization: defendants.normalizedOrganization,
      email: defendants.email,
      phone: defendants.phone,
      title: defendants.title,
      department: defendants.department,
    })
    .from(defendants)
    .where(eq(defendants.mergedIntoId, null));

  const potentialMatches = [];

  for (const defendant of allDefendants) {
    const matchReasons: string[] = [];
    let confidence = 0;

    // Name similarity
    const nameSimilarity = calculateSimilarity(normalizedName, defendant.normalizedName || '');
    if (nameSimilarity > 0.8) {
      confidence += nameSimilarity * 40; // Name is worth up to 40 points
      matchReasons.push(`Name similarity: ${(nameSimilarity * 100).toFixed(0)}%`);
    }

    // Organization similarity
    if (normalizedOrganization && defendant.normalizedOrganization) {
      const orgSimilarity = calculateSimilarity(normalizedOrganization, defendant.normalizedOrganization);
      if (orgSimilarity > 0.7) {
        confidence += orgSimilarity * 30; // Organization is worth up to 30 points
        matchReasons.push(`Organization similarity: ${(orgSimilarity * 100).toFixed(0)}%`);
      }
    }

    // Title/Department similarity
    if (data.title && defendant.title) {
      const titleSimilarity = calculateSimilarity(normalizeText(data.title), normalizeText(defendant.title));
      if (titleSimilarity > 0.6) {
        confidence += titleSimilarity * 20; // Title is worth up to 20 points
        matchReasons.push(`Title similarity: ${(titleSimilarity * 100).toFixed(0)}%`);
      }
    }

    if (data.department && defendant.department) {
      const deptSimilarity = calculateSimilarity(normalizeText(data.department), normalizeText(defendant.department));
      if (deptSimilarity > 0.6) {
        confidence += deptSimilarity * 10; // Department is worth up to 10 points
        matchReasons.push(`Department similarity: ${(deptSimilarity * 100).toFixed(0)}%`);
      }
    }

    // Only include if confidence is above threshold and has matches
    if (confidence > 50 && matchReasons.length > 0) {
      potentialMatches.push({
        id: defendant.id,
        name: defendant.name,
        organization: defendant.organization,
        confidence: Math.min(confidence, 100),
        matchReasons,
      });
    }
  }

  // Sort by confidence descending
  return potentialMatches.sort((a, b) => b.confidence - a.confidence).slice(0, 5);
}

/**
 * Main function to check for defendant duplicates
 */
export async function checkForDuplicateDefendant(data: DefendantMatchingData): Promise<MatchResult> {
  // First check for exact matches
  const exactMatchId = await findExactMatches(data);
  
  if (exactMatchId) {
    return {
      isExactMatch: true,
      existingDefendantId: exactMatchId,
      potentialMatches: [],
    };
  }

  // If no exact match, look for potential duplicates
  const potentialMatches = await findPotentialMatches(data);

  return {
    isExactMatch: false,
    potentialMatches,
  };
}

/**
 * Create a new defendant with normalized fields
 */
export async function createDefendantWithNormalization(data: DefendantMatchingData): Promise<string> {
  const defendantData = {
    name: data.name,
    title: data.title,
    organization: data.organization,
    department: data.department,
    email: data.email,
    phone: data.phone,
    normalizedName: normalizeText(data.name),
    normalizedEmail: normalizeEmail(data.email),
    normalizedPhone: normalizePhone(data.phone),
    normalizedOrganization: normalizeText(data.organization),
    isVerified: false,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const result = await db.insert(defendants).values(defendantData).returning({ id: defendants.id });
  return result[0].id;
}

/**
 * Merge duplicate defendants
 */
export async function mergeDefendants(primaryId: string, duplicateId: string): Promise<void> {
  await db.transaction(async (tx) => {
    // Mark the duplicate as merged
    await tx
      .update(defendants)
      .set({
        mergedIntoId: primaryId,
        mergedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(defendants.id, duplicateId));

    // Update all cases to point to the primary defendant
    await tx
      .update(cases)
      .set({
        defendantId: primaryId,
        updatedAt: new Date(),
      })
      .where(eq(cases.defendantId, duplicateId));

    // Update the primary defendant's case counts
    await tx.execute(sql`
      UPDATE defendants 
      SET 
        total_cases = (SELECT COUNT(*) FROM cases WHERE defendant_id = ${primaryId}),
        evidence_based_cases = (SELECT COUNT(*) FROM cases WHERE defendant_id = ${primaryId} AND is_evidence_based = true),
        opinion_based_cases = (SELECT COUNT(*) FROM cases WHERE defendant_id = ${primaryId} AND is_evidence_based = false),
        updated_at = NOW()
      WHERE id = ${primaryId}
    `);
  });
}

/**
 * Get defendant by ID, following merge chain if necessary
 */
export async function getCanonicalDefendant(defendantId: string) {
  const defendant = await db
    .select()
    .from(defendants)
    .where(eq(defendants.id, defendantId))
    .limit(1);

  if (!defendant.length) return null;

  // If this defendant was merged, follow the chain
  if (defendant[0].mergedIntoId) {
    return getCanonicalDefendant(defendant[0].mergedIntoId);
  }

  return defendant[0];
}