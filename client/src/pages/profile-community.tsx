import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, ThumbsUp, MessageSquare } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function ProfileCommunityPage() {
  const { user } = useAuth();
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const filter = urlParams.get('filter') || 'all'; // 'upvotes' or 'downvotes' or 'all'

  const getTitle = () => {
    if (filter === 'upvotes') return 'Your Community Profile - Upvotes Received';
    if (filter === 'downvotes') return 'Your Community Profile - Downvotes Received';
    return 'Your Community Profile';
  };

  const getDescription = () => {
    if (filter === 'upvotes') return 'Community interactions where you received upvotes';
    if (filter === 'downvotes') return 'Community interactions where you received downvotes';
    return 'Your performance and reputation as a community member';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">
                D
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DNounce</h1>
                <p className="text-xs text-gray-500 -mt-1">Evidence-Based Accountability</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-20">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-green-600 mb-4">👥 COMMUNITY MEMBER PROFILE - {filter || 'General'}</h1>
            <p className="text-xl text-gray-600">{getDescription()}</p>
          </div>
        </div>

        {/* Profile Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3">
              <Users className="h-6 w-6 text-green-600" />
              <span>Community Statistics</span>
              {filter && (
                <Badge variant={filter === 'upvotes' ? 'default' : 'destructive'}>
                  {filter === 'upvotes' ? 'Upvotes' : 'Downvotes'}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div className="text-center">
                <div className="text-3xl font-bold text-green-600">0</div>
                <div className="text-sm text-gray-600">Comments Posted</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-600">
                  {filter === 'upvotes' ? '47' : filter === 'downvotes' ? '3' : '47'}
                </div>
                <div className="text-sm text-gray-600">
                  {filter === 'upvotes' ? 'Upvotes Received' : filter === 'downvotes' ? 'Downvotes Received' : 'Total Upvotes'}
                </div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-600">4.1</div>
                <div className="text-sm text-gray-600">Community Rating</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-orange-600">92%</div>
                <div className="text-sm text-gray-600">Helpful Comments</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Community Activity */}
        <Card>
          <CardHeader>
            <CardTitle>
              {filter === 'upvotes' ? 'Community Posts Where You Received Upvotes' : 
               filter === 'downvotes' ? 'Community Posts Where You Received Downvotes' : 
               'Your Community Activity'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-12">
              <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {filter === 'upvotes' ? 'No upvoted comments yet' :
                 filter === 'downvotes' ? 'No downvoted comments yet' :
                 'No community activity yet'}
              </h3>
              <p className="text-gray-600">
                {filter === 'upvotes' ? 'Start engaging in case discussions to receive upvotes for helpful comments' :
                 filter === 'downvotes' ? 'Your community contributions have been well-received so far' :
                 'Join case discussions to build your community reputation'}
              </p>
            </div>
          </CardContent>
        </Card>
      </main>

      {/* Floating Back Button - Bottom Center */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <Link href="/activity">
          <Button 
            size="lg" 
            className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90" 
            data-testid="button-back-activity"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
      </div>
    </div>
  );
}