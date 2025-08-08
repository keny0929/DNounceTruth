import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Calendar, MessageSquare, ShieldCheck, User, Eye } from "lucide-react";

interface CaseCardProps {
  case: {
    id: string;
    title: string;
    summary: string;
    isEvidenceBased: boolean;
    isAnonymous: boolean;
    publishedAt: string;
    commentCount: number;
    aiVerificationScore?: string;
    submitterId?: string;
  };
  showDefendantInfo?: boolean;
  defendant?: {
    name: string;
    organization?: string;
  };
  className?: string;
}

export function CaseCard({ 
  case: caseData, 
  showDefendantInfo = true, 
  defendant, 
  className = "" 
}: CaseCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getSubmitterDisplay = () => {
    if (caseData.isAnonymous) {
      return "Anonymous";
    }
    return caseData.submitterId ? `User ${caseData.submitterId.slice(-6)}` : "Unknown";
  };

  return (
    <Card className={`hover:shadow-md transition-shadow ${className}`} data-testid="case-card">
      <CardContent className="p-6">
        <div className="flex justify-between items-start mb-3">
          <h3 className="font-semibold text-gray-900 text-lg leading-tight" data-testid="case-title">
            {caseData.title}
          </h3>
          <div className="flex items-center space-x-2 ml-4 flex-shrink-0">
            {caseData.isEvidenceBased ? (
              <Badge className="bg-accent/10 text-accent" data-testid="evidence-based-badge">
                EVIDENCE-BASED
              </Badge>
            ) : (
              <Badge className="bg-warning/10 text-warning" data-testid="opinion-based-badge">
                OPINION-BASED
              </Badge>
            )}
          </div>
        </div>

        {showDefendantInfo && defendant && (
          <div className="mb-3">
            <p className="text-sm text-gray-600" data-testid="case-defendant-info">
              <strong>Defendant:</strong> {defendant.name}
              {defendant.organization && ` (${defendant.organization})`}
            </p>
          </div>
        )}

        <p className="text-gray-600 mb-4 line-clamp-3" data-testid="case-summary">
          {caseData.summary}
        </p>

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-xs text-gray-500">
            <span className="flex items-center" data-testid="case-date">
              <Calendar className="mr-1 h-3 w-3" />
              {formatDate(caseData.publishedAt)}
            </span>
            
            <span className="flex items-center" data-testid="case-comments">
              <MessageSquare className="mr-1 h-3 w-3" />
              {caseData.commentCount || 0} comments
            </span>

            {caseData.isEvidenceBased && caseData.aiVerificationScore && (
              <span className="flex items-center text-accent" data-testid="case-verification">
                <ShieldCheck className="mr-1 h-3 w-3" />
                {parseFloat(caseData.aiVerificationScore).toFixed(0)}% Verified
              </span>
            )}

            {!caseData.isEvidenceBased && (
              <span className="flex items-center" data-testid="case-submitter">
                <User className="mr-1 h-3 w-3" />
                By: {getSubmitterDisplay()}
              </span>
            )}
          </div>

          <Button 
            variant="link" 
            className="text-primary hover:text-blue-700 text-sm font-medium p-0"
            data-testid="case-view-button"
          >
            <Eye className="mr-1 h-3 w-3" />
            View Case
          </Button>
        </div>

        {/* Additional Evidence Indicators */}
        {caseData.isEvidenceBased && (
          <div className="mt-3 pt-3 border-t border-gray-100">
            <div className="flex items-center text-xs text-gray-500 space-x-4">
              <span className="flex items-center">
                <ShieldCheck className="mr-1 h-3 w-3 text-accent" />
                AI-verified evidence
              </span>
              {caseData.isAnonymous && (
                <span className="flex items-center">
                  <User className="mr-1 h-3 w-3" />
                  Anonymous submission
                </span>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
