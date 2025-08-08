import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileText, User, MapPin, ArrowLeft, Building2, Calendar, MessageSquare, ShieldCheck, Bookmark, Star, ThumbsUp, ThumbsDown, Clock } from "lucide-react";
import { Link, useRoute } from "wouter";

export default function DefendantProfile() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [, params] = useRoute("/defendant/:id");
  const defendantId = params?.id;

  // Mock defendant data - matching RMP design
  const defendant = {
    id: defendantId,
    name: "Peter Gregory",
    title: "Professor",
    subject: "Mathematics",
    organization: "Baruch College",
    department: "Mathematics department", 
    location: "New York, NY",
    profileImage: null,
    totalCases: 15,
    verifiedCases: 12,
    wouldTakeAgain: 89,
    levelOfDifficulty: 2.2,
    overallRating: 4.1,
    tags: ["AMAZING LECTURES", "RESPECTED", "GIVES GOOD FEEDBACK", "CARING", "CLEAR GRADING CRITERIA"]
  };

  const cases = [
    {
      id: "case_001",
      title: "Unprofessional behavior during office hours",
      type: "Professional Misconduct",
      submittedDate: "2024-01-15",
      status: "verified",
      upvotes: 23,
      downvotes: 2,
      preview: "During my visit to office hours, Professor Gregory was dismissive and condescending when I asked for clarification on assignment requirements..."
    },
    {
      id: "case_002", 
      title: "Grade manipulation and favoritism",
      type: "Academic Misconduct",
      submittedDate: "2024-01-08",
      status: "under_review",
      upvotes: 18,
      downvotes: 7,
      preview: "Evidence suggests that Professor Gregory has been giving higher grades to students who attend his personal tutoring sessions..."
    },
    {
      id: "case_003",
      title: "Inappropriate comments during lectures",
      type: "Harassment",
      submittedDate: "2023-12-22",
      status: "verified",
      upvotes: 45,
      downvotes: 3,
      preview: "Multiple instances of Professor Gregory making inappropriate remarks about students' appearances and personal lives during mathematics lectures..."
    }
  ];

  return (
    <div className="min-h-screen bg-white">
      {/* Header - RMP Style */}
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm" className="text-gray-600">
                  <ArrowLeft className="h-4 w-4 mr-1" />
                  Back
                </Button>
              </Link>
              <Link href="/">
                <div className="bg-black text-white px-3 py-1 rounded text-sm font-bold">
                  DNounce
                </div>
              </Link>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="ghost" size="sm">
                <Bookmark className="h-4 w-4" />
              </Button>
              <span className="text-sm text-gray-600">
                {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
              </span>
              <Link href="/api/logout">
                <Button variant="outline" size="sm">Log Out</Button>
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-2">
        <div className="flex items-center text-sm text-gray-600">
          <Link href="/" className="hover:text-primary">Home</Link>
          <span className="mx-2">/</span>
          <span className="font-medium text-gray-900">{defendant.name}</span>
        </div>
      </div>

      {/* Main Profile Section - RMP Style */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Top Section with Name and Action Buttons */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">{defendant.name}</h1>
            <p className="text-lg text-gray-600">
              {defendant.title} in the <span className="underline cursor-pointer text-blue-600">{defendant.department}</span> at <span className="underline cursor-pointer text-blue-600">{defendant.organization}</span>
            </p>
          </div>
          <div className="flex space-x-3">
            <Link href={`/submit-case?defendant=${defendantId}`}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white px-6">
                Rate
              </Button>
            </Link>
            <Button variant="outline" className="px-6">
              Compare
            </Button>
          </div>
        </div>

        {/* Rating Cards - RMP Style */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
          {/* Left Rating Card */}
          <div className="text-center">
            <div className="text-6xl font-bold text-gray-900 mb-2">{defendant.wouldTakeAgain}%</div>
            <div className="text-lg text-gray-600">Would take again</div>
          </div>

          {/* Right Rating Card */}
          <div className="text-center">
            <div className="text-6xl font-bold text-gray-900 mb-2">{defendant.levelOfDifficulty}</div>
            <div className="text-lg text-gray-600">Level of Difficulty</div>
          </div>
        </div>

        {/* Professor Link */}
        <div className="mb-6">
          <div className="text-lg font-medium text-gray-900 underline cursor-pointer">
            I'm Professor {defendant.name.split(' ')[1]}
          </div>
        </div>

        {/* Top Tags Section */}
        <div className="mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-4">{defendant.name.split(' ')[1]}'s Top Tags</h2>
          <div className="flex flex-wrap gap-3">
            {defendant.tags.map((tag, index) => (
              <Badge 
                key={index} 
                variant="secondary" 
                className="bg-gray-200 text-gray-800 px-4 py-2 text-sm font-medium rounded-full"
              >
                {tag}
              </Badge>
            ))}
          </div>
        </div>

        {/* Cases Section */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Cases ({cases.length})</h2>
          <div className="space-y-6">
            {cases.map((case_item) => (
              <Card key={case_item.id} className="border border-gray-200 hover:border-gray-300 transition-colors cursor-pointer">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <Link href={`/case/${case_item.id}`}>
                        <h3 className="text-lg font-semibold text-gray-900 hover:text-primary mb-2">
                          {case_item.title}
                        </h3>
                      </Link>
                      <div className="flex items-center space-x-4 mb-3">
                        <Badge variant={case_item.status === 'verified' ? 'default' : 'secondary'}>
                          {case_item.status === 'verified' ? 'Verified' : 'Under Review'}
                        </Badge>
                        <Badge variant="outline">{case_item.type}</Badge>
                        <div className="flex items-center text-sm text-gray-500">
                          <Calendar className="h-4 w-4 mr-1" />
                          {new Date(case_item.submittedDate).toLocaleDateString()}
                        </div>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed mb-4">
                        {case_item.preview}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-1">
                        <ThumbsUp className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-600">{case_item.upvotes}</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ThumbsDown className="h-4 w-4 text-red-600" />
                        <span className="text-sm font-medium text-red-600">{case_item.downvotes}</span>
                      </div>
                      <div className="text-sm text-gray-500">
                        Community Score: {((case_item.upvotes / (case_item.upvotes + case_item.downvotes)) * 100).toFixed(0)}%
                      </div>
                    </div>
                    <Link href={`/case/${case_item.id}`}>
                      <Button variant="outline" size="sm">
                        View Details
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Submit Case CTA */}
        <Card className="bg-gradient-to-r from-blue-50 to-primary/5 border-blue-200">
          <CardContent className="p-6 text-center">
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              Have experience with {defendant.name}?
            </h3>
            <p className="text-gray-600 mb-4">
              Help the community by sharing your experience and evidence.
            </p>
            <Link href={`/submit-case?defendant=${defendantId}`}>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                Submit Your Case
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
