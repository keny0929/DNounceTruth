import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, Clock, Shield, AlertTriangle, FileText, User, Calendar } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function CaseConfirmation() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  // Mock case data - in real app this would come from URL params or state
  const caseData = {
    id: "case_12345",
    defendantName: "John Smith",
    defendantTitle: "Senior Manager",
    defendantOrganization: "TechCorp Inc.",
    caseType: "Workplace Misconduct",
    submittedAt: new Date().toISOString(),
    status: "verification_pending"
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <Link href="/">
              <Button variant="ghost" className="flex items-center space-x-2">
                <span className="text-xl font-bold text-primary">DNounce</span>
              </Button>
            </Link>
            <div className="flex items-center space-x-4">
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

      {/* Main Content */}
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle className="h-8 w-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Case Submitted Successfully</h1>
          <p className="text-lg text-gray-600">
            Your case has been received and is now entering the verification process
          </p>
        </div>

        {/* Case Summary Card */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Case Summary</span>
              <Badge variant="secondary">Case #{caseData.id.slice(-5)}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-6">
              {/* Defendant Info */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  Defendant Information
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Name:</span>
                    <span className="font-medium">{caseData.defendantName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Title:</span>
                    <span className="font-medium">{caseData.defendantTitle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Organization:</span>
                    <span className="font-medium">{caseData.defendantOrganization}</span>
                  </div>
                </div>
              </div>

              {/* Case Info */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center">
                  <FileText className="h-4 w-4 mr-2" />
                  Case Details
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Type:</span>
                    <span className="font-medium">{caseData.caseType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Submitted:</span>
                    <span className="font-medium">
                      {new Date(caseData.submittedAt).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <Badge className="bg-yellow-100 text-yellow-800">Verification Pending</Badge>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Process Timeline */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              What Happens Next
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Current Step */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                    <Clock className="h-4 w-4 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">Step 1: AI Verification (72 hours)</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    <span className="font-medium text-primary">Currently in progress.</span> AI systems are analyzing your 
                    evidence for authenticity, checking for deepfakes, and verifying document integrity.
                  </p>
                </div>
              </div>

              {/* Future Steps */}
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">2</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">Step 2: Plaintiff Notification (24 hours)</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    You'll be notified of the case classification and have 24 hours to review before publication.
                  </p>
                </div>
              </div>

              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <span className="text-white text-sm font-medium">3</span>
                  </div>
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">Step 3: Publication & Defendant Notification</h4>
                  <p className="text-sm text-gray-600 mt-1">
                    Case will be published and the defendant will be automatically notified via email and SMS.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Important Legal Disclaimers */}
        <Card className="mb-8 border-red-200 bg-red-50">
          <CardContent className="p-6">
            <div className="flex items-start space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900 mb-3">Important Legal Disclaimers & Responsibilities</h3>
                
                <div className="space-y-4 text-sm text-red-800">
                  <div>
                    <h4 className="font-semibold mb-2">Your Legal Responsibilities:</h4>
                    <ul className="space-y-1">
                      <li>• You have certified this information under penalty of perjury</li>
                      <li>• False accusations may result in defamation liability</li>
                      <li>• By submitting this case, you acknowledge your intent is to warn and protect others from potential harm based on your genuine experience</li>
                      <li>• All evidence will be permanently stored and may be used in legal proceedings</li>
                    </ul>
                  </div>
                  
                  <div className="border-t border-red-300 pt-3">
                    <h4 className="font-semibold mb-2">Platform Disclaimers:</h4>
                    <ul className="space-y-1">
                      <li>• <strong>DNounce is not responsible for any legal action taken against you</strong> as a result of your submission, including but not limited to defamation, harassment, or privacy violation claims <strong>by defendants or third parties</strong></li>
                      <li>• <strong>Defendants may pursue legal action directly against you</strong> for your submissions, and DNounce cannot protect you from such actions</li>
                      <li>• You assume full legal responsibility for the content of your submission and any consequences thereof</li>
                      <li>• <strong>DNounce serves only as moderators and intermediaries</strong> - we do not endorse, guarantee, or verify the truthfulness of user content beyond technical authenticity</li>
                      <li>• We are not liable for content accuracy, user disputes, or resulting legal proceedings</li>
                      <li>• The defendant has the right to request deletion through community voting</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/activity">
            <Button className="w-full sm:w-auto">
              <FileText className="h-4 w-4 mr-2" />
              View in My Cases
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="w-full sm:w-auto">
              Return to Home
            </Button>
          </Link>
          <Link href="/submit-case">
            <Button variant="outline" className="w-full sm:w-auto">
              Submit Another Case
            </Button>
          </Link>
        </div>

        {/* Contact Support */}
        <div className="text-center mt-8 pt-8 border-t border-gray-200">
          <p className="text-sm text-gray-600">
            Questions about your submission? 
            <a href="mailto:support@dnounce.com" className="text-primary hover:underline ml-1">
              Contact Support
            </a>
          </p>
        </div>
      </main>
    </div>
  );
}