import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  XCircle,
  Lock,
  Unlock,
  Shield
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { VoterBadges } from "./voter-badges";

interface Comment {
  id: string;
  caseId: string;
  userId?: string;
  content: string;
  threadType: 'pinned_debate' | 'voter_reasoning' | 'general';
  authorType: 'plaintiff' | 'defendant' | 'community' | 'voter';
  voterDecision?: 'keep' | 'drop';
  isAnonymous: boolean;
  isLocked: boolean;
  parentCommentId?: string;
  upvotes: number;
  downvotes: number;
  createdAt: string;
  user?: {
    id: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    email?: string;
    lowQualityBadgeCount?: number;
    permanentBadges?: string[];
  };
}

interface VoteRequest {
  id: string;
  caseId: string;
  status: 'active' | 'passed' | 'failed' | 'expired';
  votesFor: number;
  votesAgainst: number;
  minimumVotesRequired: number;
  expiresAt: string;
  description?: string;
}

interface VotingFlowDiscussionProps {
  caseId: string;
  isSubmitter: boolean;
}

export function VotingFlowDiscussion({ caseId, isSubmitter }: VotingFlowDiscussionProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [newComment, setNewComment] = useState("");
  const [newVoterComment, setNewVoterComment] = useState("");
  const [voterDecision, setVoterDecision] = useState<'keep' | 'drop'>('keep');
  const [isVoteAnonymous, setIsVoteAnonymous] = useState(false);
  const [activeTab, setActiveTab] = useState<"pinned" | "voting" | "general">("pinned");
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  // Fetch different comment threads
  const { data: pinnedComments = [], isLoading: loadingPinned } = useQuery<Comment[]>({
    queryKey: [`/api/cases/${caseId}/comments/pinned`],
  });

  const { data: voterComments = [], isLoading: loadingVoters } = useQuery<Comment[]>({
    queryKey: [`/api/cases/${caseId}/comments/voter-reasoning`],
  });

  const { data: generalComments = [], isLoading: loadingGeneral } = useQuery<Comment[]>({
    queryKey: [`/api/cases/${caseId}/comments/general`],
  });

  const { data: voteRequests = [], isLoading: loadingVotes } = useQuery<VoteRequest[]>({
    queryKey: [`/api/cases/${caseId}/vote-requests`],
  });

  // Check if voting is active (48 hours have passed)
  const activeVoteRequest = voteRequests.find(vr => vr.status === 'active');
  const isVotingActive = !!activeVoteRequest;
  const isPinnedLocked = isVotingActive && pinnedComments.some(c => c.isLocked);

  // Check if current user has already voted
  const userVoterComment = voterComments.find(c => c.userId === (user && typeof user === 'object' && 'id' in user ? user.id : undefined) && c.authorType === 'voter');
  const hasUserVoted = !!userVoterComment;

  // Comment mutations
  const createCommentMutation = useMutation({
    mutationFn: async (data: { content: string; threadType: string; authorType?: string; voterDecision?: string; parentId?: string; isAnonymous?: boolean }) => {
      return apiRequest(`/api/cases/${caseId}/comments`, "POST", {
        content: data.content,
        threadType: data.threadType,
        authorType: data.authorType || 'community',
        voterDecision: data.voterDecision,
        parentCommentId: data.parentId,
        isAnonymous: data.isAnonymous || false,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/cases/${caseId}/comments`] });
      setNewComment("");
      setNewVoterComment("");
      setReplyText("");
      setReplyingTo(null);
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

  const handleSubmitPinnedComment = () => {
    if (!newComment.trim()) return;
    const authorType = isSubmitter ? 'plaintiff' : 'community';
    createCommentMutation.mutate({ 
      content: newComment, 
      threadType: 'pinned_debate',
      authorType 
    });
  };

  const handleSubmitVoterComment = () => {
    // Allow vote submission even without written reasoning
    const content = newVoterComment.trim() || `Voted to ${voterDecision} this case.`;
    createCommentMutation.mutate({ 
      content, 
      threadType: 'voter_reasoning',
      authorType: 'voter',
      voterDecision,
      isAnonymous: isVoteAnonymous
    });
  };

  const handleSubmitGeneralComment = () => {
    if (!newComment.trim()) return;
    createCommentMutation.mutate({ 
      content: newComment, 
      threadType: 'general' 
    });
  };

  const handleSubmitReply = (parentId: string, threadType: string) => {
    if (!replyText.trim()) return;
    createCommentMutation.mutate({ 
      content: replyText, 
      threadType,
      parentId 
    });
  };

  const renderComment = (comment: Comment, isNested = false) => {
    const userName = comment.isAnonymous ? 'Anonymous Voter' : 
      (comment.user?.firstName && comment.user?.lastName 
        ? `${comment.user.firstName} ${comment.user.lastName}`
        : comment.user?.email?.split('@')[0] || 'Anonymous');
    
    const avatarInitials = comment.isAnonymous ? 'AV' :
      (comment.user?.firstName && comment.user?.lastName
        ? `${comment.user.firstName[0]}${comment.user.lastName[0]}`.toUpperCase()
        : userName[0]?.toUpperCase() || 'U');

    return (
      <div key={comment.id} className={`space-y-3 ${isNested ? 'ml-6 border-l-2 border-l-gray-200 dark:border-l-gray-700 pl-4' : ''}`}>
        <div className="flex items-start space-x-3 p-4 bg-white dark:bg-gray-800 rounded-lg border">
          <Avatar className="h-8 w-8">
            {comment.user?.profileImageUrl ? (
              <AvatarImage src={comment.user.profileImageUrl} alt={userName} />
            ) : null}
            <AvatarFallback className="text-xs">{avatarInitials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 space-y-2">
            <div className="flex items-center space-x-2">
              <span className="font-medium text-sm">{userName}</span>
              {comment.authorType === 'plaintiff' && (
                <Badge variant="outline" className="text-xs">Plaintiff</Badge>
              )}
              {comment.authorType === 'defendant' && (
                <Badge variant="secondary" className="text-xs">Defendant</Badge>
              )}
              {comment.authorType === 'voter' && (
                <Badge variant="default" className="text-xs font-bold">VOTER</Badge>
              )}
              {comment.voterDecision && (
                <Badge variant={comment.voterDecision === 'keep' ? 'default' : 'destructive'} className="text-xs">
                  {comment.voterDecision === 'keep' ? (
                    <>
                      <CheckCircle className="h-3 w-3 mr-1" />
                      KEEP
                    </>
                  ) : (
                    <>
                      <XCircle className="h-3 w-3 mr-1" />
                      DROP
                    </>
                  )}
                </Badge>
              )}
              {comment.user && !comment.isAnonymous && (
                <VoterBadges user={comment.user} size="sm" />
              )}
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
              </span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
              {comment.content}
            </p>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm" className="text-gray-500 dark:text-gray-400">
                <ThumbsUp className="h-4 w-4 mr-1" />
                {comment.upvotes}
              </Button>
              <Button variant="ghost" size="sm" className="text-gray-500 dark:text-gray-400">
                <ThumbsDown className="h-4 w-4 mr-1" />
                {comment.downvotes}
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                className="text-gray-500 dark:text-gray-400"
                onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                data-testid={`button-reply-${comment.id}`}
              >
                <MessageSquare className="h-4 w-4 mr-1" />
                Reply
              </Button>
            </div>
          </div>
          
          {/* Reply form */}
          {replyingTo === comment.id && isAuthenticated && (
            <div className="mt-3 space-y-2 bg-gray-50 dark:bg-gray-900 p-3 rounded">
              <Textarea
                placeholder={`Reply to ${userName}...`}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                className="min-h-[80px]"
                data-testid={`textarea-reply-${comment.id}`}
              />
              <div className="flex space-x-2">
                <Button 
                  size="sm" 
                  onClick={() => handleSubmitReply(comment.id, comment.threadType)}
                  disabled={createCommentMutation.isPending || !replyText.trim()}
                  data-testid={`button-submit-reply-${comment.id}`}
                >
                  {createCommentMutation.isPending ? "Posting..." : "Post Reply"}
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => {
                    setReplyingTo(null);
                    setReplyText("");
                  }}
                  data-testid={`button-cancel-reply-${comment.id}`}
                >
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pinned" className="flex items-center space-x-2">
            <Pin className="h-4 w-4" />
            <span>Plaintiff vs Defendant</span>
            {isPinnedLocked && <Lock className="h-3 w-3" />}
          </TabsTrigger>
          <TabsTrigger value="voting" className="flex items-center space-x-2">
            <Vote className="h-4 w-4" />
            <span>Voter Reasoning</span>
            <Badge variant="outline">{voterComments.length}</Badge>
          </TabsTrigger>
          <TabsTrigger value="general" className="flex items-center space-x-2">
            <MessageSquare className="h-4 w-4" />
            <span>Community Discussion</span>
            <Badge variant="outline">{generalComments.length}</Badge>
          </TabsTrigger>
        </TabsList>

        {/* Pinned Debate Thread */}
        <TabsContent value="pinned" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Pin className="h-5 w-5" />
                <span>Plaintiff vs Defendant Debate</span>
                {isPinnedLocked ? (
                  <Badge variant="destructive" className="ml-auto">
                    <Lock className="h-3 w-3 mr-1" />
                    Locked During Voting
                  </Badge>
                ) : (
                  <Badge variant="outline" className="ml-auto">
                    <Unlock className="h-3 w-3 mr-1" />
                    Open
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {isPinnedLocked && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    This debate thread is locked during the voting period to prevent interference with the decision-making process.
                  </AlertDescription>
                </Alert>
              )}

              {loadingPinned ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-20" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {pinnedComments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No debate comments yet</p>
                    </div>
                  ) : (
                    pinnedComments.map(comment => renderComment(comment))
                  )}
                </div>
              )}

              {isAuthenticated && !isPinnedLocked && (isSubmitter || (user && typeof user === 'object' && 'id' in user && user.id === 'defendant_user_id')) && (
                <div className="space-y-3 pt-4 border-t">
                  <Textarea
                    placeholder={isSubmitter ? "Reply as plaintiff..." : "Reply as defendant..."}
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    data-testid="textarea-pinned-comment"
                  />
                  <Button 
                    onClick={handleSubmitPinnedComment} 
                    disabled={createCommentMutation.isPending || !newComment.trim()}
                    data-testid="button-submit-pinned-comment"
                  >
                    {createCommentMutation.isPending ? "Posting..." : "Post Reply"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Voter Reasoning Thread */}
        <TabsContent value="voting" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Vote className="h-5 w-5" />
                <span>Voter Reasoning Thread</span>
                <Badge variant="outline" className="ml-auto">
                  {voterComments.length} voter{voterComments.length !== 1 ? 's' : ''}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {!isVotingActive && (
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription>
                    Voting will open 48 hours after the case is published. Only voters can post top-level comments here.
                  </AlertDescription>
                </Alert>
              )}

              {loadingVoters ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-20" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {voterComments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <Vote className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No voter reasoning yet</p>
                      {isVotingActive && <p className="text-sm">Be the first to vote and explain your decision!</p>}
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Render top-level voter reasoning posts sorted by popularity */}
                      {voterComments
                        .filter(c => !c.parentCommentId && c.authorType === 'voter')
                        .sort((a, b) => {
                          const aEngagement = a.upvotes + voterComments.filter(r => r.parentCommentId === a.id).length;
                          const bEngagement = b.upvotes + voterComments.filter(r => r.parentCommentId === b.id).length;
                          return bEngagement - aEngagement;
                        })
                        .map(voterComment => (
                          <div key={voterComment.id} className="space-y-3">
                            {renderComment(voterComment)}
                            {/* Render replies to this voter's reasoning sorted by popularity */}
                            <div className="ml-6 space-y-2">
                              {voterComments
                                .filter(c => c.parentCommentId === voterComment.id)
                                .sort((a, b) => b.upvotes - a.upvotes)
                                .map(reply => renderComment(reply, true))}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {isAuthenticated && isVotingActive && !hasUserVoted && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="flex items-center space-x-4">
                    <span className="font-medium">Your Decision:</span>
                    <div className="flex space-x-2">
                      <Button
                        variant={voterDecision === 'keep' ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setVoterDecision('keep')}
                        data-testid="button-vote-keep"
                      >
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Keep Case
                      </Button>
                      <Button
                        variant={voterDecision === 'drop' ? 'destructive' : 'outline'}
                        size="sm"
                        onClick={() => setVoterDecision('drop')}
                        data-testid="button-vote-drop"
                      >
                        <XCircle className="h-4 w-4 mr-1" />
                        Drop Case
                      </Button>
                    </div>
                  </div>
                  
                  {/* Anonymity Option */}
                  <div className="flex items-center space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <input 
                      type="checkbox" 
                      id="anonymous-vote"
                      checked={isVoteAnonymous}
                      onChange={(e) => setIsVoteAnonymous(e.target.checked)}
                      className="h-4 w-4"
                      data-testid="checkbox-anonymous-vote"
                    />
                    <label htmlFor="anonymous-vote" className="text-sm font-medium cursor-pointer">
                      {isVoteAnonymous ? (
                        <>
                          <Lock className="h-4 w-4 inline mr-1" />
                          Vote anonymously
                        </>
                      ) : (
                        <>
                          <Unlock className="h-4 w-4 inline mr-1" />
                          Vote publicly
                        </>
                      )}
                    </label>
                    <span className="text-xs text-gray-500">
                      {isVoteAnonymous ? "Your identity will be hidden" : "Your name will be shown"}
                    </span>
                  </div>

                  <Textarea
                    placeholder="Explain your reasoning for this vote (highly recommended for transparency)..."
                    value={newVoterComment}
                    onChange={(e) => setNewVoterComment(e.target.value)}
                    data-testid="textarea-voter-reasoning"
                  />
                  
                  <Button 
                    onClick={handleSubmitVoterComment} 
                    disabled={createCommentMutation.isPending}
                    data-testid="button-submit-voter-reasoning"
                  >
                    <Shield className="h-4 w-4 mr-2" />
                    {createCommentMutation.isPending ? "Posting Vote..." : 
                     newVoterComment.trim() ? "Post Vote & Reasoning" : "Post Vote Only"}
                  </Button>
                  
                  <div className="text-xs text-gray-600 dark:text-gray-400 space-y-1">
                    <p>
                      {isVoteAnonymous ? "Your vote will be anonymous" : "Your vote and name will be public"} 
                      {newVoterComment.trim() ? " with your reasoning displayed as a top-level post." : " without written reasoning."}
                    </p>
                    <p className="font-medium">
                      💡 Written reasoning is highly recommended to help the community understand your decision.
                    </p>
                  </div>
                </div>
              )}

              {hasUserVoted && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    You have already voted on this case. Your reasoning is displayed above.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* General Public Discussion */}
        <TabsContent value="general" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5" />
                <span>Community Discussion</span>
                <Badge variant="outline" className="ml-auto">
                  {generalComments.length} comment{generalComments.length !== 1 ? 's' : ''}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {loadingGeneral ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-20" />
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {generalComments.length === 0 ? (
                    <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                      <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                      <p>No public comments yet</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {/* Sort by popularity (upvotes + replies) and render threaded comments */}
                      {generalComments
                        .filter(c => !c.parentCommentId)
                        .sort((a, b) => {
                          const aEngagement = a.upvotes + generalComments.filter(r => r.parentCommentId === a.id).length;
                          const bEngagement = b.upvotes + generalComments.filter(r => r.parentCommentId === b.id).length;
                          return bEngagement - aEngagement;
                        })
                        .map(topComment => (
                          <div key={topComment.id} className="space-y-3">
                            {renderComment(topComment)}
                            {/* Render replies sorted by popularity */}
                            <div className="ml-6 space-y-2">
                              {generalComments
                                .filter(c => c.parentCommentId === topComment.id)
                                .sort((a, b) => b.upvotes - a.upvotes)
                                .map(reply => renderComment(reply, true))}
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>
              )}

              {isAuthenticated && (
                <div className="space-y-3 pt-4 border-t">
                  <Textarea
                    placeholder="Share your thoughts about this case..."
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    data-testid="textarea-general-comment"
                  />
                  <Button 
                    onClick={handleSubmitGeneralComment} 
                    disabled={createCommentMutation.isPending || !newComment.trim()}
                    data-testid="button-submit-general-comment"
                  >
                    {createCommentMutation.isPending ? "Posting..." : "Post Comment"}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}