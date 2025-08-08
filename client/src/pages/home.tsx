import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { FileText, User, MessageSquare, Calendar, ShieldCheck, Search, Upload, Vote, Star, Award, AlertTriangle, TrendingUp, Settings, LogOut, ChevronDown } from "lucide-react";
import { Link } from "wouter";
import type { User as UserType } from "@shared/schema";

export default function Home() {
  const { user } = useAuth();
  
  const { data: userCases = [], isLoading } = useQuery({
    queryKey: ["/api/user/cases"],
  });

  const { data: casesReceived = [] } = useQuery({
    queryKey: ["/api/user/cases/received"],
  });

  // Type guards and safe access
  const safeUser = user as UserType | undefined;
  const safeCases = Array.isArray(userCases) ? userCases : [];
  const safeCasesReceived = Array.isArray(casesReceived) ? casesReceived : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary/5 to-accent/5">
      {/* Header */}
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
                    {safeUser?.profileImageUrl ? (
                      <img
                        src={safeUser.profileImageUrl}
                        alt="Profile"
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                        <User className="h-4 w-4 text-gray-600" />
                      </div>
                    )}
                    <span className="text-sm text-gray-700" data-testid="text-user-name">
                      {safeUser?.displayName || 
                       (safeUser?.firstName ? `${safeUser.firstName} ${safeUser.lastName || ''}`.trim() : safeUser?.email || 'User')
                      }
                    </span>
                    <ChevronDown className="h-4 w-4 text-gray-500" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56">
                  <Link href="/activity">
                    <DropdownMenuItem className="cursor-pointer" data-testid="menu-activity">
                      <FileText className="mr-2 h-4 w-4" />
                      My Activity
                    </DropdownMenuItem>
                  </Link>
                  <Link href="/profile-setup">
                    <DropdownMenuItem className="cursor-pointer" data-testid="menu-profile">
                      <User className="mr-2 h-4 w-4" />
                      Profile Setup
                    </DropdownMenuItem>
                  </Link>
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Search Section */}
        <div className="text-center mb-16">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-4">
            DNounce
          </h1>
          <p className="text-xl text-gray-600 mb-12">Evidence-Based Accountability Platform</p>
          
          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-8">
            <div className="relative">
              <input
                type="text"
                placeholder="Search for a person or organization..."
                className="w-full px-6 py-4 text-lg border-2 border-gray-300 rounded-full focus:border-primary focus:outline-none shadow-lg"
                data-testid="input-main-search"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    const searchTerm = (e.target as HTMLInputElement).value;
                    if (searchTerm.trim()) {
                      window.location.href = `/search?name=${encodeURIComponent(searchTerm.trim())}`;
                    }
                  }
                }}
              />
              <button
                className="absolute right-3 top-1/2 transform -translate-y-1/2 bg-primary text-white p-2 rounded-full hover:bg-blue-700 transition-colors"
                data-testid="button-main-search"
                onClick={() => {
                  const searchInput = document.querySelector('[data-testid="input-main-search"]') as HTMLInputElement;
                  const searchTerm = searchInput?.value?.trim();
                  if (searchTerm) {
                    window.location.href = `/search?name=${encodeURIComponent(searchTerm)}`;
                  }
                }}
              >
                <Search className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Link href="/submit-case">
              <Button 
                size="lg" 
                className="bg-primary text-white px-8 py-4 text-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
                data-testid="button-submit-case-main"
              >
                <FileText className="mr-2 h-5 w-5" />
                Submit a Case
              </Button>
            </Link>
            <Link href="/activity">
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-4 text-lg font-semibold border-2 hover:bg-gray-50 transition-all"
                data-testid="button-activity"
              >
                <MessageSquare className="mr-2 h-5 w-5" />
                Activity
              </Button>
            </Link>
          </div>

          {/* User Profile & Stats */}
          <div className="max-w-4xl mx-auto mb-8">
            <Card className="bg-white shadow-lg border-2 border-gray-100">
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    {safeUser?.profileImageUrl ? (
                      <img
                        src={safeUser.profileImageUrl}
                        alt="Profile"
                        className="w-12 h-12 rounded-full object-cover border-2 border-primary/20"
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="h-6 w-6 text-primary" />
                      </div>
                    )}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {safeUser?.firstName ? `${safeUser.firstName} ${safeUser.lastName || ''}`.trim() : safeUser?.email || 'User'}
                      </h3>
                      <div className="grid grid-cols-2 gap-2 text-xs text-gray-600 mt-1">
                        <div className="flex items-center">
                          <Star className="h-3 w-3 text-blue-500 mr-1" />
                          <span>Plaintiff: {(safeUser as any)?.plaintiffRating > 0 ? `${(safeUser as any)?.plaintiffRating}/5` : 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="h-3 w-3 text-green-500 mr-1" />
                          <span>Community: {(safeUser as any)?.communityMemberRating > 0 ? `${(safeUser as any)?.communityMemberRating}/5` : 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="h-3 w-3 text-purple-500 mr-1" />
                          <span>Voter: {(safeUser as any)?.voterRating > 0 ? `${(safeUser as any)?.voterRating}/5` : 'N/A'}</span>
                        </div>
                        <div className="flex items-center">
                          <Star className="h-3 w-3 text-gray-500 mr-1" />
                          <span>Defendant: {(safeUser as any)?.defendantRating > 0 ? `${(safeUser as any)?.defendantRating}/5` : 'N/A'}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                  <Link href="/activity">
                    <Button variant="outline" className="border-primary text-primary hover:bg-primary hover:text-white">
                      View Full Profile
                    </Button>
                  </Link>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
                  <Link href="/activity?filter=submitted">
                    <div className="text-center p-3 bg-primary/5 rounded-lg hover:bg-primary/10 transition-colors cursor-pointer">
                      <div className="text-xl font-bold text-primary">{safeCases.length || 0}</div>
                      <div className="text-xs text-gray-600">Cases Submitted</div>
                    </div>
                  </Link>
                  <Link href="/activity?filter=received">
                    <div className="text-center p-3 bg-accent/5 rounded-lg hover:bg-accent/10 transition-colors cursor-pointer">
                      <div className="text-xl font-bold text-accent">{safeCasesReceived.length || 0}</div>
                      <div className="text-xs text-gray-600">Cases Received</div>
                    </div>
                  </Link>
                  <Link href="/activity?filter=upvotes">
                    <div className="text-center p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors cursor-pointer">
                      <div className="text-xl font-bold text-green-600">0</div>
                      <div className="text-xs text-gray-600">Upvotes Received</div>
                    </div>
                  </Link>
                  <div className="text-center p-3 bg-red-50 rounded-lg">
                    <div className="text-xl font-bold text-red-600">2</div>
                    <div className="text-xs text-gray-600">Downvotes Received</div>
                  </div>
                  <div className="text-center p-3 bg-secondary/5 rounded-lg">
                    <div className="text-xl font-bold text-secondary">85%</div>
                    <div className="text-xs text-gray-600">Verification Rate</div>
                  </div>
                </div>

                {/* Badges & Warnings Section */}
                <div className="border-t border-gray-200 pt-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900 flex items-center">
                      <Award className="h-4 w-4 mr-2 text-primary" />
                      Recent Badges & Status
                    </h4>
                    <Link href="/activity?tab=ratings">
                      <Button variant="link" className="text-primary p-0 text-sm">
                        View All
                      </Button>
                    </Link>
                  </div>

                  <div className="grid md:grid-cols-2 gap-4">
                    {/* Achievement Badges */}
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg border border-blue-200">
                        <ShieldCheck className="h-4 w-4 text-blue-600" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-blue-900">Verified Contributor</div>
                          <div className="text-xs text-blue-600">Earned 2 days ago</div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2 p-2 bg-green-50 rounded-lg border border-green-200">
                        <Vote className="h-4 w-4 text-green-600" />
                        <div className="flex-1">
                          <div className="text-sm font-medium text-green-900">Community Voter</div>
                          <div className="text-xs text-green-600">Active participant</div>
                        </div>
                      </div>
                    </div>

                    {/* Warnings & Issues */}
                    <div className="space-y-2">
                      {/* Show warning badges if user has any quality issues */}
                      {((safeUser as any)?.lowQualityBadgeCount || 0) > 0 ? (
                        <div className="flex items-center space-x-2 p-2 bg-yellow-50 rounded-lg border border-yellow-300">
                          <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-yellow-900">Low-Quality Voter</div>
                            <div className="text-xs text-yellow-600">
                              {(safeUser as any)?.lowQualityBadgeCount} badge(s) • Expires in 8 months
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center space-x-2 p-2 bg-gray-50 rounded-lg border border-gray-200">
                          <ShieldCheck className="h-4 w-4 text-gray-500" />
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-700">Good Standing</div>
                            <div className="text-xs text-gray-500">No warnings or issues</div>
                          </div>
                        </div>
                      )}

                      {/* Show permanent badges if any */}
                      {((safeUser as any)?.permanentBadges?.length || 0) > 0 && (
                        <div className="space-y-1">
                          {(safeUser as any)?.permanentBadges?.slice(0, 1).map((badge: string, index: number) => (
                            <div key={index} className="flex items-center space-x-2 p-2 bg-red-50 rounded-lg border border-red-300">
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                              <div className="flex-1">
                                <div className="text-sm font-medium text-red-900">{badge}</div>
                                <div className="text-xs text-red-600">Permanent badge</div>
                              </div>
                            </div>
                          ))}
                          {((safeUser as any)?.permanentBadges?.length || 0) > 1 && (
                            <div className="text-xs text-gray-500 text-center">
                              +{((safeUser as any)?.permanentBadges?.length || 0) - 1} more permanent badges
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Rating Breakdown */}
                  <div className="mt-4 p-4 bg-gradient-to-r from-blue-50 to-primary/5 rounded-lg border border-blue-200">
                    <h4 className="text-sm font-semibold text-blue-900 mb-3 flex items-center">
                      <TrendingUp className="h-4 w-4 mr-2" />
                      Rating Breakdown by Role
                    </h4>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-blue-100">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                          <span className="text-xs font-medium text-gray-700">As Plaintiff</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600">
                          {(safeUser as any)?.plaintiffRating > 0 ? `${(safeUser as any)?.plaintiffRating}/5` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-green-100">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                          <span className="text-xs font-medium text-gray-700">As Community Member</span>
                        </div>
                        <span className="text-sm font-bold text-green-600">
                          {(safeUser as any)?.communityMemberRating > 0 ? `${(safeUser as any)?.communityMemberRating}/5` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-purple-100">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                          <span className="text-xs font-medium text-gray-700">As Voter</span>
                        </div>
                        <span className="text-sm font-bold text-purple-600">
                          {(safeUser as any)?.voterRating > 0 ? `${(safeUser as any)?.voterRating}/5` : 'N/A'}
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-white rounded border border-gray-100">
                        <div className="flex items-center space-x-2">
                          <div className="w-2 h-2 bg-gray-400 rounded-full"></div>
                          <span className="text-xs font-medium text-gray-700">As Defendant</span>
                        </div>
                        <span className="text-sm font-bold text-gray-500">
                          {(safeUser as any)?.defendantRating > 0 ? `${(safeUser as any)?.defendantRating}/5` : 'N/A'}
                        </span>
                      </div>
                    </div>
                    <div className="mt-3 text-center">
                      <div className="text-xs text-blue-600">Overall Quality Score:</div>
                      <div className="text-lg font-bold text-blue-900">
                        {(() => {
                          const ratings = [
                            (safeUser as any)?.plaintiffRating || 0,
                            (safeUser as any)?.communityMemberRating || 0,
                            (safeUser as any)?.voterRating || 0,
                            (safeUser as any)?.defendantRating || 0
                          ].filter(r => r > 0);
                          const avg = ratings.length > 0 ? (ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1) : 'N/A';
                          return ratings.length > 0 ? `${avg}/5` : 'N/A';
                        })()}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>



        {/* Quick Links */}
        <section className="mb-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/search">
              <div className="p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all cursor-pointer bg-white text-center">
                <Search className="h-6 w-6 text-primary mx-auto mb-2" />
                <div className="font-medium text-gray-900">Advanced Search</div>
                <div className="text-sm text-gray-600">Filter by location, type</div>
              </div>
            </Link>
            <Link href="/submit-case">
              <div className="p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all cursor-pointer bg-white text-center">
                <FileText className="h-6 w-6 text-primary mx-auto mb-2" />
                <div className="font-medium text-gray-900">Submit Case</div>
                <div className="text-sm text-gray-600">Report misconduct</div>
              </div>
            </Link>
            <div className="p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all cursor-pointer bg-white text-center">
              <MessageSquare className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="font-medium text-gray-900">Recent Activity</div>
              <div className="text-sm text-gray-600">Community updates</div>
            </div>
            <div className="p-4 rounded-xl border border-gray-200 hover:shadow-md transition-all cursor-pointer bg-white text-center">
              <Vote className="h-6 w-6 text-primary mx-auto mb-2" />
              <div className="font-medium text-gray-900">Voting</div>
              <div className="text-sm text-gray-600">Active community votes</div>
            </div>
          </div>
        </section>

        {/* Your Cases Section - Compact */}
        {safeCases && safeCases.length > 0 && (
          <Card className="bg-white shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Your Recent Cases</span>
                <Badge variant="secondary" data-testid="badge-case-count" className="text-sm">
                  {safeCases.length} {safeCases.length === 1 ? 'case' : 'cases'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {safeCases.slice(0, 3).map((caseItem: any, index: number) => (
                  <div 
                    key={caseItem.id || index} 
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all bg-gray-50"
                    data-testid={`case-card-${index}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-900" data-testid={`text-case-title-${index}`}>
                        {caseItem.title || 'Untitled Case'}
                      </h4>
                      <div className="flex items-center space-x-1">
                        {caseItem.isEvidenceBased ? (
                          <Badge className="bg-accent/10 text-accent text-xs">EVIDENCE</Badge>
                        ) : (
                          <Badge className="bg-warning/10 text-warning text-xs">OPINION</Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {caseItem.verificationStatus || 'pending'}
                        </Badge>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2 line-clamp-1">
                      {caseItem.summary || 'No summary provided'}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          {caseItem.createdAt ? new Date(caseItem.createdAt).toLocaleDateString() : 'Unknown date'}
                        </span>
                        <span className="flex items-center">
                          <MessageSquare className="mr-1 h-3 w-3" />
                          {caseItem.commentCount || 0}
                        </span>
                      </div>
                      <Button variant="link" className="text-primary hover:text-blue-700 text-sm font-medium p-0">
                        View
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
              {safeCases.length > 3 && (
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">
                    View All {safeCases.length} Cases
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
