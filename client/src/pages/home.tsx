import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, User, MessageSquare, Calendar, ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export default function Home() {
  const { user } = useAuth();
  
  const { data: userCases = [], isLoading } = useQuery({
    queryKey: ["/api/user/cases"],
  });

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
    <div className="min-h-screen bg-gray-50">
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
              <div className="flex items-center space-x-2">
                {user?.profileImageUrl ? (
                  <img
                    src={user.profileImageUrl}
                    alt="Profile"
                    className="w-8 h-8 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                    <User className="h-4 w-4 text-gray-600" />
                  </div>
                )}
                <span className="text-sm text-gray-700" data-testid="text-user-name">
                  {user?.firstName || user?.email || 'User'}
                </span>
              </div>
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/api/logout'}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Welcome back, {user?.firstName || 'User'}
          </h1>
          <p className="text-gray-600">Manage your cases and track accountability progress</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-8">
          <Link href="/submit-case">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer border-2 border-dashed border-primary/30 hover:border-primary/60">
              <CardContent className="p-6 text-center">
                <FileText className="h-12 w-12 text-primary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Submit New Case</h3>
                <p className="text-gray-600">Report misconduct with evidence-based documentation</p>
              </CardContent>
            </Card>
          </Link>

          <Link href="/search">
            <Card className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardContent className="p-6 text-center">
                <User className="h-12 w-12 text-secondary mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Search Defendants</h3>
                <p className="text-gray-600">Find existing cases and accountability records</p>
              </CardContent>
            </Card>
          </Link>
        </div>

        {/* User's Cases */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Your Submitted Cases</span>
              <Badge variant="secondary" data-testid="badge-case-count">
                {userCases?.length || 0} cases
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {!userCases || userCases.length === 0 ? (
              <div className="text-center py-8">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No cases submitted yet</h3>
                <p className="text-gray-600 mb-4">Start building accountability by submitting your first case</p>
                <Link href="/submit-case">
                  <Button data-testid="button-submit-first-case">Submit Your First Case</Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {userCases.map((caseItem: any, index: number) => (
                  <div 
                    key={caseItem.id || index} 
                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    data-testid={`case-card-${index}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-medium text-gray-900" data-testid={`text-case-title-${index}`}>
                        {caseItem.title || 'Untitled Case'}
                      </h4>
                      <div className="flex items-center space-x-2">
                        {caseItem.isEvidenceBased ? (
                          <Badge className="bg-accent/10 text-accent">EVIDENCE-BASED</Badge>
                        ) : (
                          <Badge className="bg-warning/10 text-warning">OPINION-BASED</Badge>
                        )}
                        <Badge variant="outline">
                          {caseItem.verificationStatus || 'pending'}
                        </Badge>
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-3 line-clamp-2">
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
                          {caseItem.commentCount || 0} comments
                        </span>
                        {caseItem.verificationStatus === 'verified' && (
                          <span className="flex items-center">
                            <ShieldCheck className="mr-1 h-3 w-3 text-accent" />
                            Verified
                          </span>
                        )}
                      </div>
                      <Button variant="link" className="text-primary hover:text-blue-700 text-sm font-medium p-0">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
