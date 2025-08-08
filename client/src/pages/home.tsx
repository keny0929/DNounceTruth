import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { FileText, User, MessageSquare, Calendar, ShieldCheck, Search, Upload, Vote } from "lucide-react";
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
            <Link href="/search">
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-4 text-lg font-semibold border-2 hover:bg-gray-50 transition-all"
                data-testid="button-browse-cases"
              >
                <Search className="mr-2 h-5 w-5" />
                Browse All Cases
              </Button>
            </Link>
          </div>

          {/* User Stats - Compact */}
          <div className="flex justify-center space-x-8 mb-8 text-sm">
            <div className="text-center">
              <div className="text-lg font-bold text-primary">{userCases.length || 0}</div>
              <div className="text-xs text-gray-600">Your Cases</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-accent">0</div>
              <div className="text-xs text-gray-600">Community Votes</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-bold text-secondary">Active</div>
              <div className="text-xs text-gray-600">Account Status</div>
            </div>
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
        {userCases && userCases.length > 0 && (
          <Card className="bg-white shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="flex items-center justify-between text-lg">
                <span>Your Recent Cases</span>
                <Badge variant="secondary" data-testid="badge-case-count" className="text-sm">
                  {userCases.length} {userCases.length === 1 ? 'case' : 'cases'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="pt-0">
              <div className="space-y-3">
                {userCases.slice(0, 3).map((caseItem: any, index: number) => (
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
              {userCases.length > 3 && (
                <div className="mt-4 text-center">
                  <Button variant="outline" size="sm">
                    View All {userCases.length} Cases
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
