import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { CheckCircle, XCircle, User } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface PublicVote {
  id: string;
  voteType: 'for' | 'against';
  reasoning?: string;
  createdAt: string;
  user: {
    id: string;
    firstName?: string;
    lastName?: string;
    profileImageUrl?: string;
    email?: string;
  };
}

interface PublicVotesDisplayProps {
  voteRequestId: string;
}

export function PublicVotesDisplay({ voteRequestId }: PublicVotesDisplayProps) {
  const { data: votes = [], isLoading } = useQuery<PublicVote[]>({
    queryKey: [`/api/vote-requests/${voteRequestId}/votes`],
  });

  if (isLoading) {
    return (
      <div className="space-y-2">
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-8" />
        <div className="animate-pulse bg-gray-200 dark:bg-gray-700 rounded h-16" />
      </div>
    );
  }

  if (votes.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500 dark:text-gray-400">
        <User className="h-8 w-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm">No public votes yet</p>
      </div>
    );
  }

  const forVotes = votes.filter(v => v.voteType === 'for');
  const againstVotes = votes.filter(v => v.voteType === 'against');

  const renderVote = (vote: PublicVote) => {
    const userName = vote.user.firstName && vote.user.lastName 
      ? `${vote.user.firstName} ${vote.user.lastName}`
      : vote.user.email?.split('@')[0] || 'Anonymous';
    
    const avatarInitials = vote.user.firstName && vote.user.lastName
      ? `${vote.user.firstName[0]}${vote.user.lastName[0]}`.toUpperCase()
      : userName[0]?.toUpperCase() || 'U';

    return (
      <div key={vote.id} className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
        <Avatar className="h-8 w-8">
          {vote.user.profileImageUrl ? (
            <AvatarImage src={vote.user.profileImageUrl} alt={userName} />
          ) : null}
          <AvatarFallback className="text-xs">{avatarInitials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 space-y-1">
          <div className="flex items-center space-x-2">
            <span className="font-medium text-sm">{userName}</span>
            <Badge 
              variant={vote.voteType === 'for' ? 'destructive' : 'default'}
              className="text-xs"
            >
              {vote.voteType === 'for' ? (
                <>
                  <CheckCircle className="h-3 w-3 mr-1" />
                  For Dismissal
                </>
              ) : (
                <>
                  <XCircle className="h-3 w-3 mr-1" />
                  Against Dismissal
                </>
              )}
            </Badge>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              {formatDistanceToNow(new Date(vote.createdAt), { addSuffix: true })}
            </span>
          </div>
          {vote.reasoning && (
            <p className="text-sm text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 p-2 rounded border-l-2 border-l-gray-300 dark:border-l-gray-600">
              "{vote.reasoning}"
            </p>
          )}
        </div>
      </div>
    );
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center space-x-2">
          <User className="h-5 w-5" />
          <span>Public Voting Record</span>
          <Badge variant="outline" className="ml-auto">
            {votes.length} vote{votes.length !== 1 ? 's' : ''}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {forVotes.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <CheckCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
              <h4 className="font-medium text-red-600 dark:text-red-400">
                Voting FOR Dismissal ({forVotes.length})
              </h4>
            </div>
            <div className="space-y-2">
              {forVotes.map(renderVote)}
            </div>
          </div>
        )}

        {forVotes.length > 0 && againstVotes.length > 0 && (
          <Separator className="my-4" />
        )}

        {againstVotes.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center space-x-2">
              <XCircle className="h-4 w-4 text-green-600 dark:text-green-400" />
              <h4 className="font-medium text-green-600 dark:text-green-400">
                Voting AGAINST Dismissal ({againstVotes.length})
              </h4>
            </div>
            <div className="space-y-2">
              {againstVotes.map(renderVote)}
            </div>
          </div>
        )}

        <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <p className="text-xs text-blue-700 dark:text-blue-300">
            <strong>Note:</strong> Community voting is public to ensure transparency and accountability. 
            All votes and reasoning are visible to maintain trust in the platform's decision-making process.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}