import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertDefendantSchema, insertCaseSchema, insertCommentSchema } from "@shared/schema";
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

  // Case routes
  app.post('/api/cases', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body
      const caseData = insertCaseSchema.parse({
        ...req.body,
        submitterId: userId,
      });

      // Check if defendant exists, create if not
      let defendant = await storage.getDefendantByEmail(req.body.defendantEmail);
      if (!defendant) {
        defendant = await storage.createDefendant({
          name: req.body.defendantName,
          email: req.body.defendantEmail,
          organization: req.body.organization || null,
          location: req.body.location || null,
        });
      }

      // Create the case
      const newCase = await storage.createCase({
        ...caseData,
        defendantId: defendant.id,
      });

      res.status(201).json(newCase);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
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
