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
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Hero Welcome Section */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            Welcome back, {user?.firstName || 'User'}
          </h1>
          <p className="text-xl text-gray-600 mb-8">Your DNounce accountability dashboard</p>
          
          {/* User Stats */}
          <div className="flex justify-center space-x-8 mb-8">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{userCases.length || 0}</div>
              <div className="text-sm text-gray-600">Cases Submitted</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-accent">0</div>
              <div className="text-sm text-gray-600">Community Votes</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-secondary">Active</div>
              <div className="text-sm text-gray-600">Account Status</div>
            </div>
          </div>
        </div>

        {/* How It Works - Matching Landing Page */}
        <section className="mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How DNounce Works</h2>
            <p className="text-xl text-gray-600">Three simple steps to evidence-based accountability</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <Link href="/submit-case">
              <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer bg-white">
                <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Upload className="text-primary h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-4">1. Submit Evidence</h3>
                <p className="text-gray-600">Upload verified evidence of misconduct. Our AI system analyzes evidence during a 72-hour verification period, then notifies you 24 hours before publication whether your case is Evidence-Based or Opinion-Based.</p>
              </div>
            </Link>

            {/* Step 2 */}
            <Link href="/search">
              <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer bg-white">
                <div className="bg-secondary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Search className="text-secondary h-8 w-8" />
                </div>
                <h3 className="text-xl font-semibold mb-4">2. AI Verification</h3>
                <p className="text-gray-600">Advanced artificial intelligence verifies evidence authenticity, detects deepfakes, and analyzes document integrity. Cases are classified as Evidence-Based or Opinion-Based.</p>
              </div>
            </Link>

            {/* Step 3 */}
            <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-xl transition-all transform hover:scale-105 cursor-pointer bg-white">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Vote className="text-accent h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-4">3. Community Voting</h3>
              <p className="text-gray-600">Cases are published after verification and plaintiff notification. Community voting occurs only if a defendant requests deletion, participates in debate, and both parties submit evidence during a 48-hour window.</p>
            </div>
          </div>
        </section>

        {/* Your Cases Section */}
        <Card className="bg-white shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center justify-between text-2xl">
              <span>Your Submitted Cases</span>
              <Badge variant="secondary" data-testid="badge-case-count" className="text-base px-4 py-2">
                {userCases.length || 0} cases
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="p-8">
            {!userCases || userCases.length === 0 ? (
              <div className="text-center py-12">
                <div className="bg-primary/10 w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6">
                  <FileText className="h-12 w-12 text-primary" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-4">Ready to Create Change?</h3>
                <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">Start building accountability by submitting your first evidence-based case. Every case contributes to a more transparent and accountable community.</p>
                <Link href="/submit-case">
                  <Button size="lg" data-testid="button-submit-first-case" className="bg-primary text-white px-8 py-4 text-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg">
                    <FileText className="mr-2 h-5 w-5" />
                    Submit Your First Case
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-6">
                {userCases.map((caseItem: any, index: number) => (
                  <div 
                    key={caseItem.id || index} 
                    className="border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all bg-gray-50"
                    data-testid={`case-card-${index}`}
                  >
                    <div className="flex justify-between items-start mb-3">
                      <h4 className="text-lg font-semibold text-gray-900" data-testid={`text-case-title-${index}`}>
                        {caseItem.title || 'Untitled Case'}
                      </h4>
                      <div className="flex items-center space-x-2">
                        {caseItem.isEvidenceBased ? (
                          <Badge className="bg-accent/10 text-accent font-medium px-3 py-1">EVIDENCE-BASED</Badge>
                        ) : (
                          <Badge className="bg-warning/10 text-warning font-medium px-3 py-1">OPINION-BASED</Badge>
                        )}
                        <Badge variant="outline" className="font-medium px-3 py-1">
                          {caseItem.verificationStatus || 'pending'}
                        </Badge>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 mb-4 line-clamp-2 leading-relaxed">
                      {caseItem.summary || 'No summary provided'}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-6 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="mr-2 h-4 w-4" />
                          {caseItem.createdAt ? new Date(caseItem.createdAt).toLocaleDateString() : 'Unknown date'}
                        </span>
                        <span className="flex items-center">
                          <MessageSquare className="mr-2 h-4 w-4" />
                          {caseItem.commentCount || 0} comments
                        </span>
                        {caseItem.verificationStatus === 'verified' && (
                          <span className="flex items-center">
                            <ShieldCheck className="mr-2 h-4 w-4 text-accent" />
                            Verified
                          </span>
                        )}
                      </div>
                      <Button variant="default" className="bg-primary text-white hover:bg-blue-700 font-medium">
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
