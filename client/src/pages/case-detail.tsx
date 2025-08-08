import { useQuery } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { VotingFlowDiscussion } from "@/components/ui/voting-flow-discussion";
import { VotingExplanation } from "@/components/ui/voting-explanation";
import { useAuth } from "@/hooks/useAuth";
import { 
  Calendar, 
  MapPin, 
  User, 
  Shield, 
  Clock, 
  FileText, 
  ArrowLeft,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Vote
} from "lucide-react";
import { formatDistanceToNow, format } from "date-fns";

interface CaseData {
  id: string;
  title: string;
  description: string;
  relationshipType: string;
  incidentDate?: string;
  location?: string;
  verificationStatus: string;
  isEvidenceBased: boolean;
  submitterId: string;
  createdAt: string;
  publishedAt?: string;
  defendantNotified: boolean;
  commentCount: number;
  defendant: {
    id: string;
    name: string;
    organization?: string;
    location?: string;
  };
}

interface Evidence {
  id: string;
  fileName: string;
  fileType: string;
  description?: string;
  aiVerificationStatus?: string;
  createdAt: string;
}

export default function CaseDetail() {
  const [match, params] = useRoute("/case/:id");
  const { user, isAuthenticated } = useAuth();
  const caseId = params?.id;

  // Fetch case details
  const { data: caseData, isLoading: loadingCase } = useQuery<CaseData>({
    queryKey: [`/api/cases/${caseId}`],
    enabled: !!caseId,
  });

  // Fetch evidence
  const { data: evidence = [], isLoading: loadingEvidence } = useQuery<Evidence[]>({
    queryKey: [`/api/cases/${caseId}/evidence`],
    enabled: !!caseId,
  });

  if (!match || !caseId) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Case Not Found</h1>
          <Button asChild>
            <a href="/">Return to Home</a>
          </Button>
        </div>
      </div>
    );
  }

  if (loadingCase) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="space-y-6">
          <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-48" />
          <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-32" />
          <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-64" />
        </div>
      </div>
    );
  }

  if (!caseData) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-yellow-500" />
          <h1 className="text-2xl font-bold mb-4">Case Not Found</h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            The case you're looking for doesn't exist or has been removed.
          </p>
          <Button asChild>
            <a href="/">Return to Home</a>
          </Button>
        </div>
      </div>
    );
  }

  const isSubmitter = isAuthenticated && user && 'id' in user && user.id === caseData.submitterId;
  const verificationStatusColor = {
    pending: "yellow",
    verified: "green",
    rejected: "red",
    expired: "gray"
  }[caseData.verificationStatus] || "gray";

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-6">
          <Button variant="ghost" className="mb-4" asChild>
            <a href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Search
            </a>
          </Button>
          
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                {caseData.title}
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Filed {formatDistanceToNow(new Date(caseData.createdAt), { addSuffix: true })}</span>
                </div>
                {caseData.publishedAt && (
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>Published {formatDistanceToNow(new Date(caseData.publishedAt), { addSuffix: true })}</span>
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <Badge 
                variant={verificationStatusColor === "green" ? "default" : "secondary"}
                className="mb-2"
              >
                {caseData.verificationStatus === "verified" && <CheckCircle className="h-3 w-3 mr-1" />}
                {caseData.verificationStatus === "rejected" && <XCircle className="h-3 w-3 mr-1" />}
                {caseData.verificationStatus === "pending" && <Clock className="h-3 w-3 mr-1" />}
                {caseData.verificationStatus.charAt(0).toUpperCase() + caseData.verificationStatus.slice(1)}
              </Badge>
              {caseData.isEvidenceBased && (
                <div className="flex items-center text-sm text-green-600 dark:text-green-400">
                  <Shield className="h-4 w-4 mr-1" />
                  Evidence-Based
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Case Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Case Information */}
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <FileText className="h-5 w-5" />
                  <span>Case Details</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <h3 className="font-medium mb-2">Description</h3>
                  <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                    {caseData.description}
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Relationship Type
                    </h4>
                    <Badge variant="outline">{caseData.relationshipType}</Badge>
                  </div>
                  {caseData.incidentDate && (
                    <div>
                      <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-1">
                        Incident Date
                      </h4>
                      <p className="text-sm">{format(new Date(caseData.incidentDate), 'PPP')}</p>
                    </div>
                  )}
                </div>

                {caseData.location && (
                  <div>
                    <h4 className="font-medium text-sm text-gray-600 dark:text-gray-400 mb-1">
                      Location
                    </h4>
                    <div className="flex items-center space-x-1 text-sm">
                      <MapPin className="h-4 w-4" />
                      <span>{caseData.location}</span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Defendant Information */}
          <div>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <User className="h-5 w-5" />
                  <span>Defendant</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{caseData.defendant.name}</h3>
                  {caseData.defendant.organization && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {caseData.defendant.organization}
                    </p>
                  )}
                </div>

                {caseData.defendant.location && (
                  <div className="flex items-center space-x-1 text-sm text-gray-600 dark:text-gray-400">
                    <MapPin className="h-4 w-4" />
                    <span>{caseData.defendant.location}</span>
                  </div>
                )}

                <Separator />

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Notification Status:</span>
                    <Badge variant={caseData.defendantNotified ? "default" : "secondary"}>
                      {caseData.defendantNotified ? "Notified" : "Pending"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Discussion:</span>
                    <span className="font-medium">{caseData.commentCount} comments</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Evidence Summary */}
            {evidence.length > 0 && (
              <Card className="mt-4">
                <CardHeader>
                  <CardTitle className="flex items-center space-x-2">
                    <Shield className="h-5 w-5" />
                    <span>Evidence ({evidence.length})</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {evidence.map((item) => (
                      <div key={item.id} className="flex items-center justify-between text-sm">
                        <span className="truncate">{item.fileName}</span>
                        <Badge 
                          variant={item.aiVerificationStatus === "verified" ? "default" : "secondary"}
                          className="text-xs"
                        >
                          {item.aiVerificationStatus || "Pending"}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        {/* Community Voting Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Vote className="h-5 w-5" />
              <span>Community Voting</span>
              <Badge variant="outline">{caseData.commentCount} votes & comments</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Voting Explanation */}
            <VotingExplanation />
            
            {/* Voting and Discussion Interface */}
            <VotingFlowDiscussion 
              caseId={caseId} 
              isSubmitter={isSubmitter}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}