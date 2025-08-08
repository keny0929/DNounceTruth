import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { FileText, User, MessageSquare, Calendar, ShieldCheck, ThumbsUp, Heart, Reply, Vote, ArrowLeft, Award, Star, TrendingUp, AlertTriangle, Settings, LogOut, ChevronDown, Clock, Users, CheckCircle, XCircle, Shield, Activity } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function ActivityPage() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [location] = useLocation();
  const urlParams = new URLSearchParams(location.split('?')[1] || '');
  const filter = urlParams.get('filter') || 'submitted';
  const [activeTab, setActiveTab] = useState(filter === 'received' ? 'received-cases' : 'my-cases');

  const [, setLocation] = useLocation();
  const [selectedUserType, setSelectedUserType] = useState<'plaintiff' | 'defendant' | 'voter' | 'community'>('plaintiff');
  const [roleSelectionDialog, setRoleSelectionDialog] = useState<{open: boolean, type: 'upvotes' | 'downvotes' | null}>({open: false, type: null});

  // User type selection handlers
  const handleCasesSubmittedClick = () => {
    console.log('Switching to plaintiff view');
    setSelectedUserType('plaintiff');
  };

  const handleCasesReceivedClick = () => {
    console.log('Switching to defendant view');
    setSelectedUserType('defendant'); 
  };

  const handleUpvotesClick = () => {
    console.log('===== UPVOTES CLICK HANDLER TRIGGERED =====');
    setRoleSelectionDialog({open: true, type: 'upvotes'});
  };

  const handleDownvotesClick = () => {
    console.log('===== DOWNVOTES CLICK HANDLER TRIGGERED =====');
    setRoleSelectionDialog({open: true, type: 'downvotes'});
  };

  const handleRoleSelection = (role: 'voter' | 'community') => {
    console.log(`Selected ${role} for ${roleSelectionDialog.type}`);
    console.log('Previous selectedUserType:', selectedUserType);
    setSelectedUserType(role);
    console.log('New selectedUserType should be:', role);
    setRoleSelectionDialog({open: false, type: null});
  };

  // Get user type specific title and description
  const getUserTypeInfo = () => {
    switch (selectedUserType) {
      case 'plaintiff':
        return {
          title: '🏛️ Your Plaintiff Profile',
          description: 'Cases you\'ve submitted and your performance as a plaintiff',
          color: 'text-red-600'
        };
      case 'defendant':
        return {
          title: '🛡️ Your Defendant Profile', 
          description: 'Cases received against you and your defense responses',
          color: 'text-orange-600'
        };
      case 'voter':
        return {
          title: '🗳️ Your Voter Profile',
          description: 'Cases you\'ve voted on and your voting performance',
          color: 'text-blue-600'
        };
      case 'community':
        return {
          title: '👥 Your Community Profile',
          description: 'Your community interactions and contributions',
          color: 'text-green-600'
        };
    }
  };

  // Get role-specific statistics
  const getRoleStats = () => {
    switch (selectedUserType) {
      case 'plaintiff':
        return [
          { value: (userCases as any)?.length || 0, label: 'Cases Submitted', color: 'text-red-600' },
          { value: Math.floor(((userCases as any)?.length || 0) * 0.85), label: 'Cases Verified', color: 'text-green-600' },
          { value: Math.floor(((userCases as any)?.length || 0) * 0.75), label: 'Cases Published', color: 'text-blue-600' },
          { value: '85%', label: 'Success Rate', color: 'text-orange-600' }
        ];
      case 'defendant':
        return [
          { value: (casesReceived as any)?.length || 0, label: 'Cases Received', color: 'text-orange-600' },
          { value: Math.floor(((casesReceived as any)?.length || 0) * 0.4), label: 'Cases Responded', color: 'text-blue-600' },
          { value: Math.floor(((casesReceived as any)?.length || 0) * 0.2), label: 'Cases Dismissed', color: 'text-green-600' },
          { value: '67%', label: 'Response Rate', color: 'text-purple-600' }
        ];
      case 'voter':
        return [
          { value: (userVotes as any)?.length || 47, label: 'Total Votes', color: 'text-blue-600' },
          { value: Math.floor(((userVotes as any)?.length || 47) * 0.78), label: 'Quality Votes', color: 'text-green-600' },
          { value: '4.2', label: 'Voter Rating', color: 'text-yellow-600' },
          { value: '12', label: 'Badges Earned', color: 'text-purple-600' }
        ];
      case 'community':
        return [
          { value: (userInteractions as any)?.length || 23, label: 'Comments Posted', color: 'text-green-600' },
          { value: '156', label: 'Upvotes Received', color: 'text-blue-600' },
          { value: '8', label: 'Helpful Flags', color: 'text-orange-600' },
          { value: '4.5', label: 'Community Rating', color: 'text-yellow-600' }
        ];
    }
  };

  // Get role-specific tab configuration
  const getRoleTabs = () => {
    switch (selectedUserType) {
      case 'plaintiff':
        return [
          { id: 'submitted-cases', label: 'My Cases', icon: FileText },
          { id: 'case-performance', label: 'Performance', icon: TrendingUp },
          { id: 'evidence-quality', label: 'Evidence Quality', icon: Shield }
        ];
      case 'defendant':
        return [
          { id: 'received-cases', label: 'Cases Against Me', icon: AlertTriangle },
          { id: 'my-responses', label: 'My Responses', icon: Reply },
          { id: 'defense-strategy', label: 'Defense Tools', icon: Shield }
        ];
      case 'voter':
        return [
          { id: 'voting-history', label: 'Voting History', icon: Vote },
          { id: 'vote-analysis', label: 'Vote Analysis', icon: TrendingUp },
          { id: 'voting-badges', label: 'Achievements', icon: Award }
        ];
      case 'community':
        return [
          { id: 'my-comments', label: 'My Comments', icon: MessageSquare },
          { id: 'community-help', label: 'Helpful Actions', icon: Heart },
          { id: 'reputation', label: 'Reputation', icon: Star }
        ];
    }
  };

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to view activity. Redirecting to login...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 2000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch user's cases
  const { data: userCases = [], isLoading: casesLoading } = useQuery({
    queryKey: ["/api/user/cases"],
    enabled: isAuthenticated,
  });

  // Fetch cases received
  const { data: casesReceived = [], isLoading: receivedLoading } = useQuery({
    queryKey: ["/api/user/cases/received"],
    enabled: isAuthenticated,
  });

  // Fetch user's votes
  const { data: userVotes = [], isLoading: votesLoading } = useQuery({
    queryKey: ["/api/user/votes"],
    enabled: isAuthenticated,
  });

  // Fetch user's interactions (likes, replies, etc.)
  const { data: userInteractions = [], isLoading: interactionsLoading } = useQuery({
    queryKey: ["/api/user/interactions"],
    enabled: isAuthenticated,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your activity...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <Card className="w-full max-w-md mx-4">
          <CardContent className="pt-6 text-center">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Authentication Required</h2>
            <p className="text-gray-600 mb-4">You need to be logged in to view your activity.</p>
            <Button onClick={() => window.location.href = '/api/login'}>
              Login to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      {/* Header with Back Button */}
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

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/search">
                <Button variant="ghost" data-testid="nav-search">Search</Button>
              </Link>
              <Link href="/submit-case">
                <Button variant="ghost" data-testid="nav-submit">Submit Case</Button>
              </Link>
            </nav>

            <div className="flex items-center space-x-3">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="flex items-center space-x-2 hover:bg-gray-100" data-testid="button-user-menu">
                    {(user as any)?.profileImageUrl ? (
                      <img
                        src={(user as any)?.profileImageUrl}
                        alt="Profile"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                    )}
                    <span className="text-sm text-gray-700" data-testid="text-user-name">
                      {(user as any)?.displayName || 
                       ((user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any)?.email || 'User')
                      }
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <DropdownMenuItem 
                    className="cursor-pointer" 
                    onClick={() => window.location.href = '/'}
                    data-testid="menu-home"
                  >
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Home
                  </DropdownMenuItem>
                  <DropdownMenuItem 
                    className="cursor-pointer" 
                    onClick={() => window.location.href = '/profile-setup'}
                    data-testid="menu-profile"
                  >
                    <User className="mr-2 h-4 w-4" />
                    Profile Setup
                  </DropdownMenuItem>
                  <DropdownMenuItem className="cursor-pointer" data-testid="menu-settings">
                    <Settings className="mr-2 h-4 w-4" />
                    Settings
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem 
                    className="cursor-pointer text-red-600 focus:text-red-600" 
                    onClick={() => window.location.href = '/api/logout'}
                    data-testid="menu-logout"
                  >
                    <LogOut className="mr-2 h-4 w-4" />
                    Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 mt-20">
        <div className="flex justify-between items-center mb-8">
          <div>

            <h1 className={`text-3xl md:text-4xl font-bold mb-4 ${getUserTypeInfo().color}`}>{getUserTypeInfo().title}</h1>
            <p className="text-xl text-gray-600">{getUserTypeInfo().description}</p>
            <p className="text-sm text-gray-400 mt-2">DEBUG: Current user type = {selectedUserType}</p>
          </div>
          <Link href="/">
            <Button 
              variant="outline" 
              className="hidden md:flex"
              data-testid="button-back-home-desktop"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Home
            </Button>
          </Link>
        </div>

        {/* User Profile & Ratings Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          {/* Role-Specific Statistics Card */}
          <Card className="bg-gradient-to-br from-primary/10 to-accent/10">
            <CardContent className="p-6">
              <div className="flex items-center space-x-4 mb-4">
                {(user as any)?.profileImageUrl ? (
                  <img
                    src={(user as any)?.profileImageUrl}
                    alt="Profile"
                    className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center border-2 border-white shadow-lg">
                    <User className="h-8 w-8 text-primary" />
                  </div>
                )}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {(user as any)?.displayName || 
                     ((user as any)?.firstName ? `${(user as any).firstName} ${(user as any).lastName || ''}`.trim() : (user as any)?.email || 'User')
                    }
                  </h3>
                  <p className={`text-sm font-medium ${getUserTypeInfo().color}`}>
                    {selectedUserType.charAt(0).toUpperCase() + selectedUserType.slice(1)}
                  </p>
                  <div className="flex items-center mt-1">
                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                    <span className="text-sm font-medium">4.2 Rating</span>
                  </div>
                </div>
              </div>

              {/* Role-Specific Quick Stats */}
              <div className="grid grid-cols-2 gap-4 text-center">
                {getRoleStats().slice(0, 2).map((stat, index) => (
                  <div key={index}>
                    <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
                    <div className="text-xs text-gray-600">{stat.label}</div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Reputation Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <TrendingUp className="h-5 w-5 mr-2 text-primary" />
                Reputation
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Community Standing</span>
                  <Badge className="bg-green-100 text-green-800">Good</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Voter Quality</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                    <span className="text-sm font-medium">4.2/5</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Case Quality</span>
                  <div className="flex items-center">
                    <Star className="h-4 w-4 text-yellow-500 mr-1" />
                    <span className="text-sm font-medium">4.5/5</span>
                  </div>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-gray-600">Verification Rate</span>
                  <span className="text-sm font-medium text-primary">85%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Badges Card */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center">
                <Award className="h-5 w-5 mr-2 text-primary" />
                Badges & Achievements
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Achievement Badges */}
                <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg">
                  <ShieldCheck className="h-5 w-5 text-blue-600" />
                  <div>
                    <div className="text-sm font-medium text-blue-900">Verified Contributor</div>
                    <div className="text-xs text-blue-600">First verified case</div>
                  </div>
                </div>

                <div className="flex items-center space-x-2 p-2 bg-green-50 rounded-lg">
                  <Vote className="h-5 w-5 text-green-600" />
                  <div>
                    <div className="text-sm font-medium text-green-900">Community Voter</div>
                    <div className="text-xs text-green-600">Participated in voting</div>
                  </div>
                </div>

                {/* Show warning badges if user has any quality issues */}
                {false && (
                  <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded-lg border border-yellow-200">
                    <AlertTriangle className="h-5 w-5 text-yellow-600" />
                    <div>
                      <div className="text-sm font-medium text-yellow-900">Low-Quality Voter</div>
                      <div className="text-xs text-yellow-600">
                        {user.lowQualityBadgeCount} badge(s) • Expires in 8 months
                      </div>
                    </div>
                  </div>
                )}

                {/* Show permanent badges if any */}
                {false && (
                  <div className="space-y-2">
                    {user?.permanentBadges?.map((badge: string, index: number) => (
                      <div key={index} className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-200">
                        <AlertTriangle className="h-5 w-5 text-red-600" />
                        <div>
                          <div className="text-sm font-medium text-red-900">{badge}</div>
                          <div className="text-xs text-red-600">Permanent badge</div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Progress towards next achievement */}
                <div className="mt-4 pt-3 border-t border-gray-200">
                  <div className="text-xs text-gray-500 mb-1">Next Achievement</div>
                  <div className="text-sm font-medium text-gray-700">Quality Analyst</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div className="bg-primary h-2 rounded-full" style={{width: '60%'}}></div>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">Submit 3 more verified cases</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Tabs value={getRoleTabs()[0].id} onValueChange={setActiveTab} className="w-full">
          {/* Activity Statistics Grid - Clickable Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {/* Cases Submitted - Switch to Plaintiff View */}
            <Card 
              className={`cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 ${selectedUserType === 'plaintiff' ? 'border-4 border-red-500 bg-red-50' : 'border-2 border-gray-200'}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Cases Submitted clicked!');
                handleCasesSubmittedClick();
              }}
              data-testid="card-cases-submitted"
            >
              <CardContent className="p-6 text-center">
                <FileText className="h-8 w-8 text-primary mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{(userCases as any)?.length || 0}</div>
                <div className={`text-sm font-bold ${selectedUserType === 'plaintiff' ? 'text-red-600' : 'text-gray-600'}`}>
                  🏛️ Cases Submitted
                </div>
              </CardContent>
            </Card>

            {/* Cases Received - Switch to Defendant View */}
            <Card 
              className={`cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 ${selectedUserType === 'defendant' ? 'border-4 border-orange-500 bg-orange-50' : 'border-2 border-gray-200'}`}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                console.log('Cases Received clicked!');
                handleCasesReceivedClick();
              }}
              data-testid="card-cases-received"
            >
              <CardContent className="p-6 text-center">
                <AlertTriangle className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">{(casesReceived as any)?.length || 0}</div>
                <div className={`text-sm font-bold ${selectedUserType === 'defendant' ? 'text-orange-600' : 'text-gray-600'}`}>
                  🛡️ Cases Received
                </div>
              </CardContent>
            </Card>

            {/* Upvotes Received - Show Role Selection Dialog */}
            <Card 
              className={`cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 ${selectedUserType === 'community' || selectedUserType === 'voter' ? 'border-4 border-green-500 bg-green-50' : 'border-2 border-gray-200'}`}
              onClick={(e) => {
                console.log('===== UPVOTES CARD CLICKED =====');
                e.preventDefault();
                e.stopPropagation();
                handleUpvotesClick();
              }}
              data-testid="card-upvotes-received"
            >
              <CardContent className="p-6 text-center">
                <ThumbsUp className="h-8 w-8 text-green-600 mx-auto mb-2" />
                <div className="text-2xl font-bold text-gray-900">47</div>
                <div className={`text-sm font-bold ${selectedUserType === 'community' || selectedUserType === 'voter' ? 'text-green-600' : 'text-gray-600'}`}>
                  👍 Upvotes Received
                </div>
              </CardContent>
            </Card>

            {/* Downvotes Received - Show Role Selection Dialog */}
            <Card 
              className={`cursor-pointer hover:shadow-lg transition-all duration-200 hover:scale-105 ${selectedUserType === 'community' || selectedUserType === 'voter' ? 'border-4 border-red-500 bg-red-50' : 'border-2 border-gray-200'}`}
              onClick={(e) => {
                console.log('===== DOWNVOTES CARD CLICKED =====');
                e.preventDefault();
                e.stopPropagation();
                handleDownvotesClick();
              }}
              data-testid="card-downvotes-received"
            >
              <CardContent className="p-6 text-center">
                <ThumbsUp className="h-8 w-8 text-red-600 mx-auto mb-2 rotate-180" />
                <div className="text-2xl font-bold text-gray-900">3</div>
                <div className={`text-sm font-bold ${selectedUserType === 'community' || selectedUserType === 'voter' ? 'text-red-600' : 'text-gray-600'}`}>
                  👎 Downvotes Received
                </div>
              </CardContent>
            </Card>
          </div>

          <TabsList className="grid w-full grid-cols-3 mb-8 h-auto">
            {getRoleTabs().map((tab, index) => (
              <TabsTrigger 
                key={tab.id} 
                value={tab.id} 
                data-testid={`tab-${tab.id}`} 
                className="flex flex-col items-center justify-center space-y-1 px-2 py-3 text-xs"
              >
                <tab.icon className="h-4 w-4" />
                <span className="whitespace-nowrap">{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* My Cases Tab */}
          <TabsContent value="my-cases">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Submitted Cases</span>
                  <Badge variant="secondary">{(userCases as any)?.length || 0} cases</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {casesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your cases...</p>
                  </div>
                ) : (userCases as any)?.length === 0 ? (
                  <div className="text-center py-12">
                    <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No cases submitted yet</h3>
                    <p className="text-gray-600 mb-4">Start building accountability by submitting your first case</p>
                    <Link href="/submit-case">
                      <Button data-testid="button-submit-first-case">Submit Your First Case</Button>
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {(userCases as any)?.map((caseItem: any, index: number) => (
                      <div 
                        key={caseItem.id || index} 
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                        data-testid={`case-card-${index}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-semibold text-gray-900" data-testid={`text-case-title-${index}`}>
                            {caseItem.title || 'Untitled Case'}
                          </h4>
                          <div className="flex items-center space-x-2">
                            {caseItem.isEvidenceBased ? (
                              <Badge className="bg-accent/10 text-accent font-medium">EVIDENCE-BASED</Badge>
                            ) : (
                              <Badge className="bg-warning/10 text-warning font-medium">OPINION-BASED</Badge>
                            )}
                            <Badge variant="outline" className="font-medium">
                              {caseItem.verificationStatus || 'pending'}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 mb-4 line-clamp-2">
                          {caseItem.summary || 'No summary provided'}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Calendar className="mr-1 h-4 w-4" />
                              {caseItem.createdAt ? new Date(caseItem.createdAt).toLocaleDateString() : 'Unknown date'}
                            </span>
                            <span className="flex items-center">
                              <MessageSquare className="mr-1 h-4 w-4" />
                              {caseItem.commentCount || 0} comments
                            </span>
                            {caseItem.verificationStatus === 'verified' && (
                              <span className="flex items-center">
                                <ShieldCheck className="mr-1 h-4 w-4 text-accent" />
                                Verified
                              </span>
                            )}
                          </div>
                          <Button variant="default" className="bg-primary text-white hover:bg-blue-700">
                            View Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Received Cases Tab */}
          <TabsContent value="received-cases">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Cases Received (As Defendant)</span>
                  <Badge variant="secondary">{casesReceived.length} cases</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {receivedLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading cases received...</p>
                  </div>
                ) : casesReceived.length === 0 ? (
                  <div className="text-center py-12">
                    <AlertTriangle className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No cases received yet</h3>
                    <p className="text-gray-600 mb-4">Cases against you will appear here after verification</p>
                    <p className="text-sm text-gray-500">
                      You'll be notified via email when cases are published
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {casesReceived.map((caseItem: any, index: number) => (
                      <div 
                        key={caseItem.id || index} 
                        className="border border-red-200 bg-red-50/50 rounded-lg p-6 hover:shadow-md transition-shadow"
                        data-testid={`received-case-card-${index}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-semibold text-gray-900" data-testid={`text-received-case-title-${index}`}>
                            {caseItem.title || 'Case Against You'}
                          </h4>
                          <div className="flex items-center space-x-2">
                            {caseItem.isEvidenceBased ? (
                              <Badge className="bg-accent/10 text-accent font-medium">EVIDENCE-BASED</Badge>
                            ) : (
                              <Badge className="bg-warning/10 text-warning font-medium">OPINION-BASED</Badge>
                            )}
                            <Badge variant="outline" className="font-medium">
                              {caseItem.verificationStatus || 'pending'}
                            </Badge>
                          </div>
                        </div>
                        
                        <p className="text-gray-600 mb-4 line-clamp-2">
                          {caseItem.summary || 'No summary provided'}
                        </p>
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Calendar className="mr-1 h-4 w-4" />
                              {caseItem.publishedAt ? new Date(caseItem.publishedAt).toLocaleDateString() : 'Unknown date'}
                            </span>
                            <span className="flex items-center">
                              <MessageSquare className="mr-1 h-4 w-4" />
                              {caseItem.commentCount || 0} comments
                            </span>
                          </div>
                          <div className="flex space-x-2">
                            <Button variant="outline" className="text-red-600 border-red-300 hover:bg-red-50">
                              Request Deletion
                            </Button>
                            <Button variant="default" className="bg-primary text-white hover:bg-blue-700">
                              View Case
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* My Votes Tab */}
          <TabsContent value="my-votes">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Community Votes</span>
                  <Badge variant="secondary">{userVotes.length} votes</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {votesLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your votes...</p>
                  </div>
                ) : userVotes.length === 0 ? (
                  <div className="text-center py-12">
                    <Vote className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No votes cast yet</h3>
                    <p className="text-gray-600 mb-4">Participate in community voting when deletion requests are active</p>
                    <p className="text-sm text-gray-500">
                      Voting occurs only when defendants request deletion and participate in debate
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userVotes.map((vote: any, index: number) => (
                      <div 
                        key={vote.id || index} 
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                        data-testid={`vote-card-${index}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <h4 className="text-lg font-semibold text-gray-900">
                            Vote on Case: {vote.caseTitle || 'Case'}
                          </h4>
                          <div className="flex items-center space-x-2">
                            <Badge className={vote.voteType === 'for' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                              {vote.voteType === 'for' ? 'KEEP CASE' : 'DELETE CASE'}
                            </Badge>
                            {vote.isAnonymous && (
                              <Badge variant="outline">ANONYMOUS</Badge>
                            )}
                          </div>
                        </div>
                        
                        {vote.reasoning && (
                          <p className="text-gray-600 mb-4">
                            <strong>Your reasoning:</strong> {vote.reasoning}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span className="flex items-center">
                              <Calendar className="mr-1 h-4 w-4" />
                              {vote.createdAt ? new Date(vote.createdAt).toLocaleDateString() : 'Unknown date'}
                            </span>
                          </div>
                          <Button variant="link" className="text-primary">
                            View Case
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Interested Tab */}
          <TabsContent value="interested">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>Your Interactions</span>
                  <Badge variant="secondary">{userInteractions.length} interactions</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {interactionsLoading ? (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading your interactions...</p>
                  </div>
                ) : userInteractions.length === 0 ? (
                  <div className="text-center py-12">
                    <Heart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">No interactions yet</h3>
                    <p className="text-gray-600 mb-4">
                      Start engaging with the community by liking comments, replying to discussions, and following interesting cases
                    </p>
                    <div className="space-y-2 text-sm text-gray-500">
                      <p>• Like helpful comments and explanations</p>
                      <p>• Reply to ongoing discussions</p>
                      <p>• Follow cases you're interested in</p>
                      <p>• Upvote quality voter reasoning</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {userInteractions.map((interaction: any, index: number) => (
                      <div 
                        key={interaction.id || index} 
                        className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                        data-testid={`interaction-card-${index}`}
                      >
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center space-x-3">
                            {interaction.type === 'like' && <ThumbsUp className="h-5 w-5 text-blue-600" />}
                            {interaction.type === 'reply' && <Reply className="h-5 w-5 text-green-600" />}
                            {interaction.type === 'follow' && <Heart className="h-5 w-5 text-red-600" />}
                            <div>
                              <h4 className="font-semibold text-gray-900">
                                {interaction.type === 'like' && 'Liked Comment'}
                                {interaction.type === 'reply' && 'Replied to Comment'}
                                {interaction.type === 'follow' && 'Following Case'}
                              </h4>
                              <p className="text-sm text-gray-600">
                                on "{interaction.caseTitle || 'Case'}"
                              </p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {new Date(interaction.createdAt || Date.now()).toLocaleDateString()}
                          </Badge>
                        </div>
                        
                        {interaction.content && (
                          <p className="text-gray-600 mb-4 text-sm">
                            {interaction.content}
                          </p>
                        )}
                        
                        <Button variant="link" className="text-primary p-0">
                          View Original
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Ratings & Reviews Tab */}
          <TabsContent value="ratings">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Your Ratings Given */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Ratings You've Given</span>
                    <Badge variant="secondary">12 ratings</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Sample rating entries */}
                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-900">Case: "Workplace Harassment Report"</h4>
                        <div className="flex items-center">
                          {[1,2,3,4,5].map((star) => (
                            <Star key={star} className={`h-4 w-4 ${star <= 4 ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        "Well-documented evidence and clear presentation of facts. Professional handling of sensitive matter."
                      </p>
                      <div className="text-xs text-gray-500">
                        Rated 2 days ago
                      </div>
                    </div>

                    <div className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium text-gray-900">Voter Reasoning by @community_member</h4>
                        <div className="flex items-center">
                          {[1,2,3,4,5].map((star) => (
                            <Star key={star} className={`h-4 w-4 ${star <= 5 ? 'text-yellow-500 fill-yellow-500' : 'text-gray-300'}`} />
                          ))}
                        </div>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">
                        "Excellent analysis of the evidence. Thorough reasoning that helped me understand the case better."
                      </p>
                      <div className="text-xs text-gray-500">
                        Rated 1 week ago
                      </div>
                    </div>

                    <div className="text-center py-4">
                      <Button variant="outline" size="sm">
                        View All Ratings Given
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Ratings Received */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Ratings You've Received</span>
                    <div className="flex items-center space-x-2">
                      <Star className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm font-medium">4.3 avg</span>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Rating breakdown */}
                    <div className="space-y-2">
                      {[
                        { stars: 5, count: 8, percentage: 67 },
                        { stars: 4, count: 3, percentage: 25 },
                        { stars: 3, count: 1, percentage: 8 },
                        { stars: 2, count: 0, percentage: 0 },
                        { stars: 1, count: 0, percentage: 0 }
                      ].map((rating) => (
                        <div key={rating.stars} className="flex items-center space-x-2">
                          <span className="text-sm w-6">{rating.stars}</span>
                          <Star className="h-3 w-3 text-yellow-500" />
                          <div className="flex-1 bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-yellow-500 h-2 rounded-full" 
                              style={{width: `${rating.percentage}%`}}
                            ></div>
                          </div>
                          <span className="text-xs text-gray-500 w-8">{rating.count}</span>
                        </div>
                      ))}
                    </div>

                    <div className="border-t border-gray-200 pt-4">
                      <h4 className="font-medium text-gray-900 mb-3">Recent Reviews</h4>
                      <div className="space-y-3">
                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center">
                              {[1,2,3,4,5].map((star) => (
                                <Star key={star} className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                              ))}
                            </div>
                            <span className="text-xs text-gray-500">3 days ago</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            "Great voter reasoning. Clear, logical, and well-supported arguments."
                          </p>
                          <div className="text-xs text-gray-500 mt-1">
                            On your vote for Case #427
                          </div>
                        </div>

                        <div className="bg-gray-50 rounded-lg p-3">
                          <div className="flex items-center justify-between mb-1">
                            <div className="flex items-center">
                              {[1,2,3,4].map((star) => (
                                <Star key={star} className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                              ))}
                              <Star className="h-3 w-3 text-gray-300" />
                            </div>
                            <span className="text-xs text-gray-500">1 week ago</span>
                          </div>
                          <p className="text-sm text-gray-600">
                            "Solid case submission with good evidence. Could have included more context."
                          </p>
                          <div className="text-xs text-gray-500 mt-1">
                            On your case: "Academic Misconduct Report"
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="text-center pt-2">
                      <Button variant="outline" size="sm">
                        View All Reviews
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </main>
      


      {/* Role Selection Dialog */}
      <Dialog open={roleSelectionDialog.open} onOpenChange={(open) => setRoleSelectionDialog({open, type: null})}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              Choose Your Profile Type
            </DialogTitle>
            <DialogDescription>
              You want to view your {roleSelectionDialog.type} as which type of user?
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-3">
              {/* Voter Option */}
              <Card 
                className="cursor-pointer hover:shadow-md transition-all duration-200 border-2 hover:border-primary/50" 
                onClick={() => handleRoleSelection('voter')}
                data-testid="option-voter-profile"
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Vote className="h-8 w-8 text-primary" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Voter Profile</h3>
                      <p className="text-sm text-gray-600">
                        View {roleSelectionDialog.type} from your voting activity and deletion case participation
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Community Member Option */}
              <Card 
                className="cursor-pointer hover:shadow-md transition-all duration-200 border-2 hover:border-primary/50" 
                onClick={() => handleRoleSelection('community')}
                data-testid="option-community-profile"
              >
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3">
                    <Users className="h-8 w-8 text-green-600" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Community Member Profile</h3>
                      <p className="text-sm text-gray-600">
                        View {roleSelectionDialog.type} from your general community interactions and discussions
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Back Button - Bottom Center (Arrow Only) */}
      <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
        <Link href="/">
          <Button 
            size="lg" 
            className="rounded-full w-14 h-14 shadow-lg hover:shadow-xl transition-all duration-200 bg-primary hover:bg-primary/90" 
            data-testid="button-back-home"
          >
            <ArrowLeft className="h-6 w-6" />
          </Button>
        </Link>
      </div>
    </div>
  );
}