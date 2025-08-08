import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { checkForDuplicateDefendant, createDefendantWithNormalization } from "./defendantMatcher";
import { insertCaseSchema } from "@shared/schema";
import { 
  insertDefendantSchema, 
  insertCaseSchema, 
  insertCommentSchema,
  insertVoteRequestSchema,
  insertVoteSchema,
  insertCommentVoteSchema 
} from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // User profile update route
  app.put('/api/user/profile', isAuthenticated, async (req: any, res) => {
    try {
      console.log("Profile update request body:", req.body);
      const userId = req.user.claims.sub;
      console.log("User ID:", userId);
      
      const { firstName, lastName, bio, location, preferredContactMethod } = req.body;
      
      // Get current user to check if they already have a display name
      const currentUser = await storage.getUser(userId);
      let displayName = currentUser?.displayName;
      
      // Only generate display name if user doesn't have one (PERMANENT - never changes)
      if (!displayName) {
        const adjectives = ['Swift', 'Brave', 'Wise', 'Sharp', 'Bold', 'Clear', 'Fair', 'Just', 'True', 'Noble'];
        const nouns = ['Truth', 'Light', 'Voice', 'Guard', 'Watch', 'Shield', 'Seeker', 'Mind', 'Heart', 'Soul'];
        const randomAdjective = adjectives[Math.floor(Math.random() * adjectives.length)];
        const randomNoun = nouns[Math.floor(Math.random() * nouns.length)];
        const randomNum = Math.floor(Math.random() * 999) + 1;
        displayName = `${randomAdjective}${randomNoun}${randomNum}`;
        console.log("Generated NEW permanent display name:", displayName);
      } else {
        console.log("Keeping existing display name:", displayName);
      }
      
      // Set contact preferences: text+email for plaintiff/defendant, platform for voter/general
      const contactMethod = preferredContactMethod || 'both';
      
      const profileData = {
        firstName,
        lastName,
        displayName, // Keep existing or assign new permanent one
        bio,
        location,
        preferredContactMethod: contactMethod
      };
      
      console.log("Profile data to update:", profileData);
      
      const updatedUser = await storage.updateUserProfile(userId, profileData);
      
      console.log("Profile updated successfully:", updatedUser);
      res.json(updatedUser);
    } catch (error) {
      console.error("Error updating user profile:", error);
      console.error("Error details:", error.message, error.stack);
      res.status(500).json({ message: "Failed to update profile", error: error.message });
    }
  });

  // Check for duplicate defendants before creating cases
  app.post("/api/defendants/check-duplicate", isAuthenticated, async (req, res) => {
    try {
      const { name, email, phone, organization, title, department } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: "Name is required" });
      }

      const matchResult = await checkForDuplicateDefendant({
        name,
        email,
        phone,
        organization,
        title,
        department,
      });

      res.json(matchResult);
    } catch (error) {
      console.error("Error checking for duplicate defendant:", error);
      res.status(500).json({ message: "Failed to check for duplicates" });
    }
  });

  // Defendant routes
  app.get('/api/defendants/search', async (req, res) => {
    try {
      const { name, location, relationshipType, limit = '20', offset = '0' } = req.query;
      
      const defendants = await storage.searchDefendants({
        name: name as string,
        location: location as string,
        relationshipType: relationshipType as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string),
      });
      
      res.json(defendants);
    } catch (error) {
      console.error("Error searching defendants:", error);
      res.status(500).json({ message: "Failed to search defendants" });
    }
  });

  app.get('/api/defendants/:id', async (req, res) => {
    try {
      const defendant = await storage.getDefendant(req.params.id);
      if (!defendant) {
        return res.status(404).json({ message: "Defendant not found" });
      }
      res.json(defendant);
    } catch (error) {
      console.error("Error fetching defendant:", error);
      res.status(500).json({ message: "Failed to fetch defendant" });
    }
  });

  app.get('/api/defendants/:id/cases', async (req, res) => {
    try {
      const cases = await storage.getCasesByDefendant(req.params.id);
      res.json(cases);
    } catch (error) {
      console.error("Error fetching defendant cases:", error);
      res.status(500).json({ message: "Failed to fetch cases" });
    }
  });

  // Case routes with deduplication
  app.post('/api/cases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const result = insertCaseSchema.safeParse(req.body);
      if (!result.success) {
        return res.status(400).json({
          message: "Invalid input",
          errors: result.error.issues,
        });
      }

      const caseData = result.data;
      
      // Check if defendant already exists or create new one with deduplication
      let defendantId = caseData.defendantId;
      
      if (!defendantId && req.body.defendantInfo) {
        const { name, email, phone, organization, title, department } = req.body.defendantInfo;
        
        // Check for duplicates first
        const matchResult = await checkForDuplicateDefendant({
          name,
          email,
          phone,
          organization,
          title,
          department,
        });

        if (matchResult.isExactMatch && matchResult.existingDefendantId) {
          defendantId = matchResult.existingDefendantId;
        } else {
          // Create new defendant with normalized fields
          defendantId = await createDefendantWithNormalization({
            name,
            email,
            phone,
            organization,
            title,
            department,
          });
        }
      }

      const caseId = await storage.createCase({
        ...caseData,
        defendantId,
        submitterId: userId,
      });

      res.status(201).json({ 
        id: caseId,
        defendantId,
        duplicateCheck: req.body.defendantInfo ? {
          foundExistingDefendant: !!defendantId && defendantId !== caseData.defendantId
        } : undefined
      });
    } catch (error) {
      console.error("Error creating case:", error);
      res.status(500).json({ message: "Failed to create case" });
    }
  });

  app.get('/api/cases/:id', async (req, res) => {
    try {
      const caseData = await storage.getCase(req.params.id);
      if (!caseData) {
        return res.status(404).json({ message: "Case not found" });
      }
      res.json(caseData);
    } catch (error) {
      console.error("Error fetching case:", error);
      res.status(500).json({ message: "Failed to fetch case" });
    }
  });

  app.get('/api/cases/:id/evidence', async (req, res) => {
    try {
      const evidence = await storage.getEvidenceByCase(req.params.id);
      res.json(evidence);
    } catch (error) {
      console.error("Error fetching evidence:", error);
      res.status(500).json({ message: "Failed to fetch evidence" });
    }
  });

  app.get('/api/cases/:id/comments', async (req, res) => {
    try {
      const comments = await storage.getCommentsByCase(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching comments:", error);
      res.status(500).json({ message: "Failed to fetch comments" });
    }
  });

  app.post('/api/cases/:id/comments', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const commentData = insertCommentSchema.parse({
        ...req.body,
        caseId: req.params.id,
        userId,
      });

      const newComment = await storage.createComment(commentData);
      res.status(201).json(newComment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating comment:", error);
      res.status(500).json({ message: "Failed to create comment" });
    }
  });

  // Location routes
  app.get('/api/locations/search', async (req, res) => {
    try {
      const { q } = req.query;
      if (!q || typeof q !== 'string') {
        return res.json([]);
      }
      
      const locations = await storage.searchLocations(q);
      res.json(locations);
    } catch (error) {
      console.error("Error searching locations:", error);
      res.status(500).json({ message: "Failed to search locations" });
    }
  });

  // User dashboard routes
  app.get('/api/user/cases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const cases = await storage.getCasesBySubmitter(userId);
      res.json(cases);
    } catch (error) {
      console.error("Error fetching user cases:", error);
      res.status(500).json({ message: "Failed to fetch user cases" });
    }
  });

  // Cases received by user (as defendant)
  app.get('/api/user/cases/received', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const casesReceived = await storage.getCasesReceivedByUser(userId);
      res.json(casesReceived);
    } catch (error) {
      console.error("Error fetching cases received:", error);
      res.status(500).json({ message: "Failed to fetch received cases" });
    }
  });

  // Enhanced comment routes for threaded discussions
  app.get('/api/cases/:id/comments/pinned', async (req, res) => {
    try {
      const comments = await storage.getPinnedDebateThread(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching pinned debate thread:", error);
      res.status(500).json({ message: "Failed to fetch pinned debate thread" });
    }
  });

  app.get('/api/cases/:id/comments/voter-reasoning', async (req, res) => {
    try {
      const comments = await storage.getVoterReasoningComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching voter reasoning comments:", error);
      res.status(500).json({ message: "Failed to fetch voter reasoning comments" });
    }
  });

  app.get('/api/cases/:id/comments/general', async (req, res) => {
    try {
      const comments = await storage.getGeneralComments(req.params.id);
      res.json(comments);
    } catch (error) {
      console.error("Error fetching general comments:", error);
      res.status(500).json({ message: "Failed to fetch general comments" });
    }
  });

  // Comment voting routes
  app.post('/api/comments/:id/vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const commentId = req.params.id;
      const { voteType } = req.body; // 'up' or 'down'

      if (!['up', 'down'].includes(voteType)) {
        return res.status(400).json({ message: "Invalid vote type" });
      }

      // Check if user already voted
      const existingVote = await storage.getUserCommentVote(commentId, userId);
      
      if (existingVote) {
        if (existingVote.voteType === voteType) {
          // Same vote type, remove vote
          await storage.deleteCommentVote(commentId, userId);
          res.json({ message: "Vote removed" });
        } else {
          // Different vote type, delete old and create new
          await storage.deleteCommentVote(commentId, userId);
          const newVote = await storage.createCommentVote({
            commentId,
            userId,
            voteType,
          });
          res.json(newVote);
        }
      } else {
        // No existing vote, create new
        const newVote = await storage.createCommentVote({
          commentId,
          userId,
          voteType,
        });
        res.json(newVote);
      }
    } catch (error) {
      console.error("Error voting on comment:", error);
      res.status(500).json({ message: "Failed to vote on comment" });
    }
  });

  // Vote request routes (case dismissal)
  app.post('/api/cases/:id/vote-request', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const caseId = req.params.id;

      // Check if there's already an active vote request for this case
      const activeVotes = await storage.getActiveVoteRequestsByCase(caseId);
      if (activeVotes.length > 0) {
        return res.status(400).json({ message: "A vote request is already active for this case" });
      }

      // Create vote request with 168-hour (7 days) expiry
      const expiresAt = new Date();
      expiresAt.setHours(expiresAt.getHours() + 168);

      const voteRequestData = insertVoteRequestSchema.parse({
        caseId,
        requestedByUserId: userId,
        description: req.body.description || "Request to dismiss this case due to insufficient evidence or validity concerns",
        expiresAt,
        minimumVotesRequired: req.body.minimumVotesRequired || 9,
      });

      const newVoteRequest = await storage.createVoteRequest(voteRequestData);
      res.status(201).json(newVoteRequest);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating vote request:", error);
      res.status(500).json({ message: "Failed to create vote request" });
    }
  });

  app.get('/api/cases/:id/vote-requests', async (req, res) => {
    try {
      const voteRequests = await storage.getActiveVoteRequestsByCase(req.params.id);
      res.json(voteRequests);
    } catch (error) {
      console.error("Error fetching vote requests:", error);
      res.status(500).json({ message: "Failed to fetch vote requests" });
    }
  });

  // Vote on vote request (NON-ANONYMOUS - public voting for accountability)
  app.post('/api/vote-requests/:id/vote', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const voteRequestId = req.params.id;
      const { voteType, reasoning } = req.body; // 'for' or 'against', optional reasoning

      if (!['for', 'against'].includes(voteType)) {
        return res.status(400).json({ message: "Invalid vote type" });
      }

      // Check if user already voted
      const existingVote = await storage.getUserVoteOnRequest(voteRequestId, userId);
      
      if (existingVote) {
        if (existingVote.voteType === voteType) {
          // Same vote type, remove vote
          await storage.deleteVote(voteRequestId, userId);
          res.json({ message: "Vote removed" });
        } else {
          // Different vote type, delete old and create new
          await storage.deleteVote(voteRequestId, userId);
          const newVote = await storage.createVote({
            voteRequestId,
            userId,
            voteType,
            reasoning: reasoning || null,
          });
          res.json(newVote);
        }
      } else {
        // No existing vote, create new
        const newVote = await storage.createVote({
          voteRequestId,
          userId,
          voteType,
          reasoning: reasoning || null,
        });
        res.json(newVote);
      }

      // Check if vote request should be closed
      const voteRequest = await storage.getVoteRequest(voteRequestId);
      if (voteRequest) {
        const totalVotes = voteRequest.votesFor + voteRequest.votesAgainst;
        if (totalVotes >= voteRequest.minimumVotesRequired) {
          const status = voteRequest.votesFor > voteRequest.votesAgainst ? 'passed' : 'failed';
          await storage.closeVoteRequest(voteRequestId, status);
          
          // TODO: If passed, implement case dismissal logic
          if (status === 'passed') {
            console.log(`Vote request ${voteRequestId} passed - case should be dismissed`);
          }
        }
      }

    } catch (error) {
      console.error("Error voting on request:", error);
      res.status(500).json({ message: "Failed to vote on request" });
    }
  });

  // Get public votes for a vote request (showing who voted and their reasoning)
  app.get('/api/vote-requests/:id/votes', async (req, res) => {
    try {
      const voteRequestId = req.params.id;
      const votes = await storage.getPublicVotesByRequest(voteRequestId);
      res.json(votes);
    } catch (error) {
      console.error("Error fetching public votes:", error);
      res.status(500).json({ message: "Failed to fetch votes" });
    }
  });

  // Special endpoint for creating defendant responses (pinned)
  app.post('/api/cases/:id/defendant-response', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const caseId = req.params.id;

      // Verify this is actually the defendant responding
      const caseData = await storage.getCase(caseId);
      if (!caseData) {
        return res.status(404).json({ message: "Case not found" });
      }

      // For now, we'll allow any authenticated user to respond as defendant
      // In production, you'd want to verify the user is actually the defendant
      
      const commentData = insertCommentSchema.parse({
        ...req.body,
        caseId,
        userId,
        threadType: 'pinned_debate',
        isDefendantResponse: true,
        isPinned: true,
      });

      const newComment = await storage.createComment(commentData);
      res.status(201).json(newComment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating defendant response:", error);
      res.status(500).json({ message: "Failed to create defendant response" });
    }
  });

  // Special endpoint for plaintiff replies in pinned thread
  app.post('/api/cases/:id/plaintiff-reply', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const caseId = req.params.id;

      // Verify this is the case submitter
      const caseData = await storage.getCase(caseId);
      if (!caseData) {
        return res.status(404).json({ message: "Case not found" });
      }

      if (caseData.submitterId !== userId) {
        return res.status(403).json({ message: "Only the case submitter can reply in the pinned thread" });
      }
      
      const commentData = insertCommentSchema.parse({
        ...req.body,
        caseId,
        userId,
        threadType: 'pinned_debate',
        isDefendantResponse: false,
      });

      const newComment = await storage.createComment(commentData);
      res.status(201).json(newComment);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Error creating plaintiff reply:", error);
      res.status(500).json({ message: "Failed to create plaintiff reply" });
    }
  });

  // File upload route (placeholder for evidence upload)
  app.post('/api/evidence/upload', isAuthenticated, async (req: any, res) => {
    try {
      // TODO: Implement actual file upload with cloud storage
      // For now, return a mock response
      res.json({ 
        fileUrl: 'https://example.com/evidence/sample.pdf',
        fileName: 'sample.pdf',
        fileSize: 1024000,
        uploadedAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Error uploading evidence:", error);
      res.status(500).json({ message: "Failed to upload evidence" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
