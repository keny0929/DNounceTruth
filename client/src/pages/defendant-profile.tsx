import { useEffect } from "react";
import { useParams, Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CaseCard } from "@/components/case-card";
import { User, MapPin, ArrowLeft, Building2, Calendar, MessageSquare, ShieldCheck } from "lucide-react";

export default function DefendantProfile() {
  const { id } = useParams<{ id: string }>();

  const { data: defendant, isLoading: defendantLoading, error: defendantError } = useQuery({
    queryKey: ["/api/defendants", id],
  });

  const { data: cases, isLoading: casesLoading } = useQuery({
    queryKey: ["/api/defendants", id, "cases"],
    enabled: !!defendant,
  });

  if (defendantLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading defendant profile...</p>
        </div>
      </div>
    );
  }

  if (defendantError || !defendant) {
    return (
      <div className="min-h-screen bg-gray-50">
        {/* Header */}
        <header className="bg-white shadow-sm border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <Link href="/">
                <div className="flex items-center space-x-3 cursor-pointer">
                  <div className="bg-primary text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">
                    D
                  </div>
                  <div>
                    <h1 className="text-2xl font-bold text-gray-900">DNounce</h1>
                    <p className="text-xs text-gray-500 -mt-1">Evidence-Based Accountability</p>
                  </div>
                </div>
              </Link>

              <nav className="hidden md:flex items-center space-x-8">
                <Link href="/search">
                  <Button variant="ghost" data-testid="nav-search">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Search
                  </Button>
                </Link>
              </nav>

              <div className="flex items-center space-x-3">
                <Button 
                  variant="outline" 
                  onClick={() => window.location.href = '/api/login'}
                  data-testid="button-login"
                >
                  Login
                </Button>
              </div>
            </div>
          </div>
        </header>

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Card>
            <CardContent className="text-center py-12">
              <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Defendant Not Found</h3>
              <p className="text-gray-600 mb-4">
                The defendant profile you're looking for doesn't exist or has been removed.
              </p>
              <Link href="/search">
                <Button data-testid="button-back-to-search">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Search
                </Button>
              </Link>
            </CardContent>
          </Card>
        </main>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 7) return "text-red-800 bg-red-100";
    if (score >= 4) return "text-yellow-800 bg-yellow-100";
    return "text-green-800 bg-green-100";
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/">
              <div className="flex items-center space-x-3 cursor-pointer">
                <div className="bg-primary text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">
                  D
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-gray-900">DNounce</h1>
                  <p className="text-xs text-gray-500 -mt-1">Evidence-Based Accountability</p>
                </div>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-8">
              <Link href="/search">
                <Button variant="ghost" data-testid="nav-search">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Search
                </Button>
              </Link>
              <Link href="/">
                <Button variant="ghost" data-testid="nav-home">Home</Button>
              </Link>
            </nav>

            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login-profile"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Profile Header */}
        <Card className="mb-8">
          <CardContent className="p-8">
            <div className="flex items-start justify-between mb-6">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 bg-gray-300 rounded-xl flex items-center justify-center">
                  {defendant.profileImageUrl ? (
                    <img
                      src={defendant.profileImageUrl}
                      alt={defendant.name}
                      className="w-20 h-20 rounded-xl object-cover"
                    />
                  ) : (
                    <User className="text-gray-500 h-8 w-8" />
                  )}
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-defendant-name">
                    {defendant.name}
                  </h1>
                  {defendant.organization && (
                    <p className="text-lg text-gray-600 flex items-center mb-1" data-testid="text-defendant-organization">
                      <Building2 className="h-4 w-4 mr-2" />
                      {defendant.organization}
                    </p>
                  )}
                  {defendant.location && (
                    <p className="text-sm text-gray-500 flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      {defendant.location}
                    </p>
                  )}
                </div>
              </div>
              
              {/* DNounce Score */}
              <div className="text-center">
                <div className={`text-4xl font-bold w-24 h-24 rounded-full flex items-center justify-center mb-2 ${getScoreColor(parseFloat(defendant.dnounceScore || '0'))}`}>
                  {parseFloat(defendant.dnounceScore || '0').toFixed(1)}
                </div>
                <p className="text-sm font-medium text-gray-600">DNounce Score</p>
                <p className="text-xs text-gray-500">
                  Based on {defendant.totalCases || 0} cases
                </p>
              </div>
            </div>

            {/* Case Statistics */}
            <div className="bg-gray-50 rounded-xl p-6">
              <h2 className="font-semibold text-gray-900 mb-4">Case Breakdown</h2>
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-3xl font-bold text-gray-900" data-testid="text-total-cases">
                    {defendant.totalCases || 0}
                  </div>
                  <p className="text-sm text-gray-600">Total Cases</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-accent" data-testid="text-evidence-based">
                    {defendant.evidenceBasedCases || 0}
                  </div>
                  <p className="text-sm text-gray-600">Evidence-Based</p>
                </div>
                <div>
                  <div className="text-3xl font-bold text-warning" data-testid="text-opinion-based">
                    {defendant.opinionBasedCases || 0}
                  </div>
                  <p className="text-sm text-gray-600">Opinion-Based</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Cases Section */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Cases</span>
              <Badge variant="secondary" data-testid="badge-case-count">
                {cases?.length || 0} published cases
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {casesLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-600">Loading cases...</p>
              </div>
            ) : !cases || cases.length === 0 ? (
              <div className="text-center py-12">
                <MessageSquare className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Cases Published</h3>
                <p className="text-gray-600 mb-4">
                  No verified cases have been published for this defendant yet.
                </p>
                <div className="text-sm text-gray-500 space-y-1">
                  <p>Cases may still be under verification or pending publication.</p>
                  <p>Only verified cases with completed evidence review are displayed.</p>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {cases.map((caseItem: any, index: number) => (
                  <CaseCard 
                    key={caseItem.id || index} 
                    case={caseItem} 
                    showDefendantInfo={false}
                    data-testid={`case-card-${index}`}
                  />
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
