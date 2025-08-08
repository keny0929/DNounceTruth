import { storage } from "./storage";

// Badge system constants
export const BADGE_THRESHOLDS = {
  AUTO_BADGE_DOWNVOTES: 5, // Automatic 1-year badge
  TRIGGER_VOTER_PERCENTAGE: 0.33, // 33% of voters needed to trigger escalation
  PUBLIC_APPROVAL_PERCENTAGE: 0.50, // 50% public approval needed for permanent badge
};

// Check if a comment has reached the 5-downvote threshold for automatic badge
export async function checkAutoLowQualityBadge(commentId: string) {
  const comment = await storage.getComment(commentId);
  if (!comment || comment.downvotes < BADGE_THRESHOLDS.AUTO_BADGE_DOWNVOTES) {
    return false;
  }

  // Apply automatic 1-year badge
  await storage.incrementUserLowQualityBadge(comment.userId);
  
  // Create badge report record
  await storage.createBadgeReport({
    targetUserId: comment.userId,
    reporterId: "system", // System-generated report
    reportType: "5_downvote",
    targetCommentId: commentId,
    status: "auto_applied",
    badgeApplied: true,
  });

  return true;
}

// Check if voters can trigger the 33% escalation process
export async function checkVoterTriggerEscalation(caseId: string, targetUserId: string, reporterId: string, targetCommentId?: string) {
  // Get all voters for this case
  const activeVoters = await storage.getActiveVotersByCase(caseId);
  const totalVoters = activeVoters.length;
  
  if (totalVoters < 3) {
    return { canTrigger: false, reason: "Not enough voters to trigger escalation" };
  }

  // Check how many voters have flagged this user/comment
  const existingReports = await storage.getBadgeReportsByTarget(targetUserId, "33_percent_trigger");
  const voterReports = existingReports.filter(report => 
    activeVoters.some(voter => voter.userId === report.reporterId)
  );

  const triggerThreshold = Math.ceil(totalVoters * BADGE_THRESHOLDS.TRIGGER_VOTER_PERCENTAGE);
  
  if (voterReports.length + 1 >= triggerThreshold) {
    // Create escalation report
    await storage.createBadgeReport({
      targetUserId,
      reporterId,
      reportType: "33_percent_trigger", 
      targetCommentId,
      voterCount: totalVoters,
      status: "pending",
    });

    return { canTrigger: true, reportId: "created", votersNeeded: triggerThreshold, totalVoters };
  }

  return { 
    canTrigger: false, 
    votersReported: voterReports.length + 1,
    votersNeeded: triggerThreshold,
    totalVoters 
  };
}

// Process public voting on a badge escalation
export async function processPublicBadgeVote(reportId: string, voteType: "for" | "against") {
  const report = await storage.getBadgeReport(reportId);
  if (!report || report.status !== "pending") {
    return { success: false, reason: "Invalid or inactive report" };
  }

  // Update vote counts
  if (voteType === "for") {
    await storage.incrementBadgeReportVotes(reportId, "for");
  } else {
    await storage.incrementBadgeReportVotes(reportId, "against");
  }

  // Check if we have enough total votes to make a decision (example: minimum 10 public votes)
  const updatedReport = await storage.getBadgeReport(reportId);
  const totalVotes = (updatedReport?.publicVotesFor || 0) + (updatedReport?.publicVotesAgainst || 0);
  
  if (totalVotes >= 10) {
    const approvalRate = (updatedReport?.publicVotesFor || 0) / totalVotes;
    
    if (approvalRate >= BADGE_THRESHOLDS.PUBLIC_APPROVAL_PERCENTAGE) {
      // Apply permanent badge
      await storage.addPermanentBadge(updatedReport.targetUserId, `Convicted Low-Quality Voter - Case ${reportId}`);
      await storage.updateBadgeReport(reportId, "approved", true);
      
      return { success: true, decision: "approved", approvalRate };
    } else {
      // Reject the badge application
      await storage.updateBadgeReport(reportId, "rejected", false);
      return { success: true, decision: "rejected", approvalRate };
    }
  }

  return { success: true, decision: "pending", totalVotes, approvalRate: (updatedReport?.publicVotesFor || 0) / totalVotes };
}