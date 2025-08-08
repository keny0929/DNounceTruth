import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { PublicVotesDisplay } from "@/components/ui/public-votes-display";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  Pin, 
  Vote,
  Clock,
  AlertTriangle,
  User,
  CheckCircle,
  XCircle
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Comment {
  id: string;
  content: string;
  authorType: string;
  threadType: string;
  isDefendantResponse: boolean;
  isPinned: boolean;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  updatedAt: string;
  userId: string;
  parentCommentId?: string;
}

interface VoteRequest {
  id: string;
  description: string;
  votesFor: number;
  votesAgainst: number;
  minimumVotesRequired: number;
  status: string;
  expiresAt: string;
  createdAt: string;
  requestedByUserId: string;
}

interface CaseDiscussionProps {
  caseId: string;
  isSubmitter: boolean;
}

export function CaseDiscussion({ caseId, isSubmitter }: CaseDiscussionProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [newComment, setNewComment] = useState("");
  const [newVoteRequestDescription, setNewVoteRequestDescription] = useState("");
  const [voteReasoning, setVoteReasoning] = useState("");
  const [showVoteRequestForm, setShowVoteRequestForm] = useState(false);
  const [showVoteReasoning, setShowVoteReasoning] = useState<{ [key: string]: boolean }>({});
  const [activeTab, setActiveTab] = useState<"pinned" | "general">("pinned");

  // Fetch pinned debate thread
  const { data: pinnedComments = [], isLoading: loadingPinned } = useQuery<Comment[]>({
    queryKey: [`/api/cases/${caseId}/comments/pinned`],
  });

  // Fetch general comments
  const { data: generalComments = [], isLoading: loadingGeneral } = useQuery<Comment[]>({
    queryKey: [`/api/cases/${caseId}/comments/general`],
  });

  // Fetch active vote requests
  const { data: voteRequests = [], isLoading: loadingVotes } = useQuery<VoteRequest[]>({
    queryKey: [`/api/cases/${caseId}/vote-requests`],
  });

  // Comment mutations
  const createCommentMutation = useMutation({
    mutationFn: async (data: { content: string; threadType: string }) => {
      const endpoint = data.threadType === 'pinned_debate' && isSubmitter 
        ? `/api/cases/${caseId}/plaintiff-reply`
        : `/api/cases/${caseId}/comments`;
      
      return apiRequest(endpoint, "POST", {
        content: data.content,
        threadType: data.threadType,
        authorType: isSubmitter ? 'plaintiff' : 'community',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments/pinned`] });
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments/general`] });
      setNewComment("");
      toast({
        title: "Comment posted",
        description: "Your comment has been added to the discussion.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to post comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Defendant response mutation (special case)
  const createDefendantResponseMutation = useMutation({
    mutationFn: async (content: string) => {
      return apiRequest(`/api/cases/${caseId}/defendant-response`, "POST", {
        content,
        authorType: 'defendant',
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments/pinned`] });
      toast({
        title: "Response posted",
        description: "Your response has been pinned to the top of the discussion.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to post defendant response. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Comment voting mutation
  const voteCommentMutation = useMutation({
    mutationFn: async ({ commentId, voteType }: { commentId: string; voteType: 'up' | 'down' }) => {
      return apiRequest(`/api/comments/${commentId}/vote`, "POST", { voteType });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments/pinned`] });
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments/general`] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to vote on comment. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Vote request mutation
  const createVoteRequestMutation = useMutation({
    mutationFn: async (description: string) => {
      return apiRequest(`/api/cases/${caseId}/vote-request`, "POST", { description });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/vote-requests`] });
      setNewVoteRequestDescription("");
      setShowVoteRequestForm(false);
      toast({
        title: "Vote request created",
        description: "Community members can now vote on dismissing this case.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to create vote request. There may already be an active vote for this case.",
        variant: "destructive",
      });
    },
  });

  // Vote on request mutation
  const voteOnRequestMutation = useMutation({
    mutationFn: async ({ voteRequestId, voteType, reasoning }: { voteRequestId: string; voteType: 'for' | 'against'; reasoning?: string }) => {
      return apiRequest(`/api/vote-requests/${voteRequestId}/vote`, "POST", { voteType, reasoning });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/vote-requests`] });
      toast({
        title: "Vote recorded",
        description: "Your vote has been counted.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to record vote. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmitComment = () => {
    if (!newComment.trim()) return;
    
    createCommentMutation.mutate({
      content: newComment,
      threadType: activeTab === 'pinned' ? 'pinned_debate' : 'general'
    });
  };

  const handleDefendantResponse = () => {
    if (!newComment.trim()) return;
    createDefendantResponseMutation.mutate(newComment);
    setNewComment("");
  };

  const handleVoteComment = (commentId: string, voteType: 'up' | 'down') => {
    voteCommentMutation.mutate({ commentId, voteType });
  };

  const handleCreateVoteRequest = () => {
    if (!newVoteRequestDescription.trim()) return;
    createVoteRequestMutation.mutate(newVoteRequestDescription);
  };

  const handleVoteOnRequest = (voteRequestId: string, voteType: 'for' | 'against') => {
    const reasoning = voteReasoning.trim() || undefined;
    voteOnRequestMutation.mutate({ voteRequestId, voteType, reasoning });
    setVoteReasoning("");
    setShowVoteReasoning(prev => ({ ...prev, [voteRequestId]: false }));
  };

  const toggleVoteReasoning = (voteRequestId: string) => {
    setShowVoteReasoning(prev => ({ ...prev, [voteRequestId]: !prev[voteRequestId] }));
  };

  const renderComment = (comment: Comment) => (
    <div key={comment.id} className="border-l-4 border-l-gray-200 dark:border-l-gray-700 pl-4 py-3">
      <div className="flex items-start space-x-3">
        <Avatar className="h-8 w-8">
          <AvatarFallback>
            {comment.isDefendantResponse ? 'D' : comment.authorType === 'plaintiff' ? 'P' : 'C'}
          </AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-2">
          <div className="flex items-center space-x-2">
            <Badge variant={comment.isDefendantResponse ? "destructive" : comment.authorType === 'plaintiff' ? "default" : "secondary"}>
              {comment.isDefendantResponse ? 'Defendant' : 
               comment.authorType === 'plaintiff' ? 'Plaintiff' : 'Community'}
            </Badge>
            {comment.isPinned && <Pin className="h-4 w-4 text-blue-500" />}
            <span className="text-sm text-gray-500 dark:text-gray-400">
              {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
            </span>
          </div>
          <p className="text-gray-900 dark:text-gray-100">{comment.content}</p>
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVoteComment(comment.id, 'up')}
              disabled={!isAuthenticated || voteCommentMutation.isPending}
              data-testid={`button-upvote-${comment.id}`}
            >
              <ThumbsUp className="h-4 w-4 mr-1" />
              {comment.upvotes}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleVoteComment(comment.id, 'down')}
              disabled={!isAuthenticated || voteCommentMutation.isPending}
              data-testid={`button-downvote-${comment.id}`}
            >
              <ThumbsDown className="h-4 w-4 mr-1" />
              {comment.downvotes}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );

  const renderVoteRequest = (voteRequest: VoteRequest) => {
    const totalVotes = voteRequest.votesFor + voteRequest.votesAgainst;
    const isExpired = new Date(voteRequest.expiresAt) < new Date();
    const progress = (totalVotes / voteRequest.minimumVotesRequired) * 100;

    return (
      <Card key={voteRequest.id} className="mb-4">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center space-x-2">
              <Vote className="h-5 w-5" />
              <span>Case Dismissal Vote</span>
              <Badge variant={voteRequest.status === 'active' ? 'default' : 'secondary'}>
                {voteRequest.status}
              </Badge>
            </CardTitle>
            <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
              <Clock className="h-4 w-4" />
              <span>
                {isExpired ? 'Expired' : `Expires ${formatDistanceToNow(new Date(voteRequest.expiresAt), { addSuffix: true })}`}
              </span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-gray-700 dark:text-gray-300 mb-4">{voteRequest.description}</p>
          
          <div className="space-y-3">
            <div className="text-sm">
              <div className="flex justify-between mb-1">
                <span>Progress: {totalVotes} / {voteRequest.minimumVotesRequired} votes</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                  style={{ width: `${Math.min(progress, 100)}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 text-center">
              <div className="space-y-1">
                <div className="flex items-center justify-center space-x-1 text-green-600 dark:text-green-400">
                  <CheckCircle className="h-4 w-4" />
                  <span className="font-medium">For Dismissal</span>
                </div>
                <div className="text-2xl font-bold">{voteRequest.votesFor}</div>
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-center space-x-1 text-red-600 dark:text-red-400">
                  <XCircle className="h-4 w-4" />
                  <span className="font-medium">Against Dismissal</span>
                </div>
                <div className="text-2xl font-bold">{voteRequest.votesAgainst}</div>
              </div>
            </div>

            {isAuthenticated && voteRequest.status === 'active' && !isExpired && (
              <div className="space-y-3 pt-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Cast Your Public Vote:</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleVoteReasoning(voteRequest.id)}
                    data-testid={`button-toggle-reasoning-${voteRequest.id}`}
                  >
                    {showVoteReasoning[voteRequest.id] ? 'Hide' : 'Add'} Reasoning
                  </Button>
                </div>

                {showVoteReasoning[voteRequest.id] && (
                  <Textarea
                    placeholder="Explain your vote (optional but encouraged for transparency)"
                    value={voteReasoning}
                    onChange={(e) => setVoteReasoning(e.target.value)}
                    className="text-sm"
                    data-testid={`textarea-vote-reasoning-${voteRequest.id}`}
                  />
                )}

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleVoteOnRequest(voteRequest.id, 'for')}
                    disabled={voteOnRequestMutation.isPending}
                    data-testid={`button-vote-for-${voteRequest.id}`}
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Vote For Dismissal
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleVoteOnRequest(voteRequest.id, 'against')}
                    disabled={voteOnRequestMutation.isPending}
                    data-testid={`button-vote-against-${voteRequest.id}`}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Vote Against Dismissal
                  </Button>
                </div>

                <div className="text-xs text-gray-600 dark:text-gray-400 bg-yellow-50 dark:bg-yellow-900/20 p-2 rounded">
                  <strong>Transparency Notice:</strong> Your vote and reasoning will be publicly visible to ensure 
                  accountability in the community decision-making process.
                </div>
              </div>
            )}

            {/* Show public voting record */}
            {(voteRequest.votesFor > 0 || voteRequest.votesAgainst > 0) && (
              <div className="mt-4">
                <PublicVotesDisplay voteRequestId={voteRequest.id} />
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loadingPinned || loadingGeneral || loadingVotes) {
    return (
      <div className="space-y-4">
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-32" />
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-24" />
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-24" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Vote Requests Section */}
      {voteRequests.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Active Community Votes</h3>
          {voteRequests.map(renderVoteRequest)}
        </div>
      )}

      {/* Create Vote Request */}
      {isAuthenticated && !showVoteRequestForm && voteRequests.length === 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            If you believe this case lacks sufficient evidence or validity, you can request the community to vote on dismissing it.
            <Button
              variant="link"
              className="p-0 ml-2 h-auto"
              onClick={() => setShowVoteRequestForm(true)}
              data-testid="button-create-vote-request"
            >
              Create vote request
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {showVoteRequestForm && (
        <Card>
          <CardHeader>
            <CardTitle>Request Case Dismissal Vote</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="Explain why you believe this case should be dismissed (e.g., insufficient evidence, false accusations, etc.)"
              value={newVoteRequestDescription}
              onChange={(e) => setNewVoteRequestDescription(e.target.value)}
              data-testid="textarea-vote-request-description"
            />
            <div className="flex space-x-2">
              <Button
                onClick={handleCreateVoteRequest}
                disabled={!newVoteRequestDescription.trim() || createVoteRequestMutation.isPending}
                data-testid="button-submit-vote-request"
              >
                Create Vote Request
              </Button>
              <Button
                variant="outline"
                onClick={() => setShowVoteRequestForm(false)}
                data-testid="button-cancel-vote-request"
              >
                Cancel
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Discussion Tabs */}
      <div className="space-y-4">
        <div className="flex space-x-1 border-b">
          <Button
            variant={activeTab === 'pinned' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('pinned')}
            className="rounded-b-none"
            data-testid="tab-pinned-debate"
          >
            <Pin className="h-4 w-4 mr-2" />
            Pinned Debate ({pinnedComments.length})
          </Button>
          <Button
            variant={activeTab === 'general' ? 'default' : 'ghost'}
            onClick={() => setActiveTab('general')}
            className="rounded-b-none"
            data-testid="tab-general-discussion"
          >
            <MessageSquare className="h-4 w-4 mr-2" />
            General Discussion ({generalComments.length})
          </Button>
        </div>

        {/* Comments Display */}
        <div className="space-y-4">
          {activeTab === 'pinned' ? (
            <div className="space-y-4">
              {pinnedComments.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <Pin className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No responses yet in the pinned debate thread.</p>
                  {isSubmitter && (
                    <p className="text-sm mt-2">As the plaintiff, your responses will appear here for direct debate with the defendant.</p>
                  )}
                </div>
              ) : (
                pinnedComments.map(renderComment)
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {generalComments.length === 0 ? (
                <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No general comments yet. Start the community discussion!</p>
                </div>
              ) : (
                generalComments.map(renderComment)
              )}
            </div>
          )}
        </div>

        {/* Comment Form */}
        {isAuthenticated && (
          <Card>
            <CardContent className="pt-6">
              <div className="space-y-4">
                <Textarea
                  placeholder={
                    activeTab === 'pinned' 
                      ? isSubmitter 
                        ? "Reply in the pinned debate thread..."
                        : "Respond as defendant (your response will be pinned)..."
                      : "Join the general discussion..."
                  }
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  data-testid="textarea-new-comment"
                />
                <div className="flex space-x-2">
                  {activeTab === 'pinned' && !isSubmitter ? (
                    <Button
                      onClick={handleDefendantResponse}
                      disabled={!newComment.trim() || createDefendantResponseMutation.isPending}
                      data-testid="button-post-defendant-response"
                    >
                      Post Defendant Response
                    </Button>
                  ) : (
                    <Button
                      onClick={handleSubmitComment}
                      disabled={!newComment.trim() || createCommentMutation.isPending}
                      data-testid="button-post-comment"
                    >
                      Post Comment
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {!isAuthenticated && (
          <Alert>
            <User className="h-4 w-4" />
            <AlertDescription>
              Please{" "}
              <a href="/api/login" className="underline">
                log in
              </a>{" "}
              to participate in the discussion or vote on comments.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
}