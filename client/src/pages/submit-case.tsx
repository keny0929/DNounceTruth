import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { FileUpload } from "@/components/ui/file-upload";
import { Clock, Upload, ArrowLeft, ChevronDown, X } from "lucide-react";
import { Link, useLocation } from "wouter";

export default function SubmitCase() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [location, setLocation] = useLocation();
  const [formData, setFormData] = useState({
    defendantName: "",
    defendantEmail: "",
    defendantPhoneNumber: "",
    organization: "",
    relationshipType: "",
    title: "",
    summary: "",
    location: "",
  });
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Authentication Required",
        description: "You need to be logged in to submit a case. Redirecting to login...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 2000);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  const submitCaseMutation = useMutation({
    mutationFn: async (caseData: any) => {
      const response = await apiRequest("POST", "/api/cases", caseData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Case Submitted Successfully",
        description: "Your case has been submitted for AI verification. You'll be notified within 72 hours.",
      });
      // Reset form
      setFormData({
        defendantName: "",
        defendantEmail: "",
        defendantPhoneNumber: "",
        organization: "",
        relationshipType: "",
        title: "",
        summary: "",
        location: "",
      });
      setUploadedFiles([]);
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Submission Failed",
        description: "There was an error submitting your case. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.defendantName || (!formData.defendantEmail && !formData.defendantPhoneNumber) || !formData.relationshipType || !formData.summary) {
      toast({
        title: "Missing Required Fields",
        description: "Please fill in all required fields and provide either email or phone number for defendant notification.",
        variant: "destructive",
      });
      return;
    }

    submitCaseMutation.mutate({
      ...formData,
      title: formData.title || `Case against ${formData.defendantName}`,
    });
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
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
            <p className="text-gray-600 mb-4">You need to be logged in to submit a case.</p>
            <Button onClick={() => window.location.href = '/api/login'}>
              Login to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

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
              <Link href="/">
                <Button variant="ghost" data-testid="nav-home">
                  <ArrowLeft className="mr-2 h-4 w-4" />
                  Back to Home
                </Button>
              </Link>
              <Link href="/search">
                <Button variant="ghost" data-testid="nav-search">Search</Button>
              </Link>
            </nav>

            <div className="flex items-center space-x-3">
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
      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Submit a Case</h1>
          <p className="text-xl text-gray-600">Report misconduct with evidence-based accountability</p>
        </div>

        <Card>
          <CardContent className="p-8">
            {/* Verification Process Notice */}
            <Alert className="bg-blue-50 border border-blue-200 mb-8">
              <AlertDescription>
                <h3 className="font-semibold text-blue-900 mb-2">Verification Process</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>• <strong>72-hour verification period:</strong> AI analyzes evidence for authenticity</p>
                  <p>• <strong>24-hour pre-notification:</strong> You'll be notified if case is "Evidence-Based" or "Opinion-Based"</p>
                  <p>• <strong>Anonymity options:</strong> Available for evidence-based cases only</p>
                  <p>• <strong>Defendant notification:</strong> Occurs when case is published</p>
                </div>
              </AlertDescription>
            </Alert>

            {/* Scroll Down Indicator */}
            <div className="flex justify-center mb-8 py-4">
              <div className="flex flex-col items-center text-blue-600">
                <p className="text-base font-medium mb-3">👇 Fill out defendant information below</p>
                <ChevronDown className="h-8 w-8 animate-bounce text-blue-500" />
              </div>
            </div>

            <form onSubmit={handleSubmit}>
              {/* Defendant Information */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Defendant Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <Input
                      required
                      value={formData.defendantName}
                      onChange={(e) => handleInputChange('defendantName', e.target.value)}
                      data-testid="input-defendant-name"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email</label>
                    <Input
                      type="email"
                      value={formData.defendantEmail}
                      onChange={(e) => handleInputChange('defendantEmail', e.target.value)}
                      data-testid="input-defendant-email"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                    <p className="text-xs text-gray-500 mt-1">For email notification to defendant</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                    <Input
                      type="tel"
                      value={formData.defendantPhoneNumber}
                      onChange={(e) => handleInputChange('defendantPhoneNumber', e.target.value)}
                      placeholder="(555) 123-4567"
                      data-testid="input-defendant-phone"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                    <p className="text-xs text-gray-500 mt-1">For SMS notification to defendant</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Organization/Company</label>
                    <Input
                      value={formData.organization}
                      onChange={(e) => handleInputChange('organization', e.target.value)}
                      data-testid="input-defendant-organization"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Type *</label>
                    <Select 
                      required 
                      value={formData.relationshipType} 
                      onValueChange={(value) => handleInputChange('relationshipType', value)}
                    >
                      <SelectTrigger data-testid="select-case-relationship-type" className="border-2 border-gray-300 focus:border-primary">
                        <SelectValue placeholder="Select relationship type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="employer-employee">Employer/Employee</SelectItem>
                        <SelectItem value="teacher-student">Teacher/Student</SelectItem>
                        <SelectItem value="professional-services">Professional Services</SelectItem>
                        <SelectItem value="personal-relationship">Personal Relationship</SelectItem>
                        <SelectItem value="public-figure">Public Figure</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                {/* Notification Method Notice */}
                <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-800">
                    <strong>Defendant Notification:</strong> Provide either email or phone number. 
                    If you provide a phone number, the defendant will be notified via SMS. 
                    If you provide an email, they will be notified via email.
                  </p>
                </div>
              </div>

              {/* Case Details */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Case Details</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Case Title</label>
                    <Input
                      value={formData.title}
                      onChange={(e) => handleInputChange('title', e.target.value)}
                      placeholder="Brief description of the case..."
                      data-testid="input-case-title"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                    <p className="text-xs text-gray-500 mt-1">Optional - will auto-generate if left blank</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Case Summary *</label>
                    <Textarea
                      required
                      rows={4}
                      value={formData.summary}
                      onChange={(e) => handleInputChange('summary', e.target.value)}
                      placeholder="Provide a clear summary of the misconduct..."
                      data-testid="textarea-case-summary"
                      className="border-2 border-gray-300 focus:border-primary"
                    />
                  </div>
                </div>
              </div>

              {/* Evidence Upload */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Evidence Upload</h3>
                <FileUpload
                  files={uploadedFiles}
                  onFilesChange={setUploadedFiles}
                />
                <Alert className="mt-4 bg-gray-50">
                  <AlertDescription>
                    <p className="text-sm text-gray-700 font-medium mb-2">Evidence Quality Notice:</p>
                    <p className="text-sm text-gray-600">High-quality evidence (verified documents, recordings, communications) will be classified as "Evidence-Based" and may qualify for anonymous submission. Personal accounts without supporting documentation will be classified as "Opinion-Based" and require identification.</p>
                  </AlertDescription>
                </Alert>
              </div>

              {/* Comprehensive Terms & Conditions */}
              <div className="border-t border-gray-200 pt-6">
                <div className="bg-gray-50 border border-gray-300 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1 h-4 w-4 text-primary focus:ring-primary border-gray-400 rounded"
                      data-testid="checkbox-comprehensive-terms"
                    />
                    <div className="flex-1">
                      <p className="font-semibold text-gray-900 mb-3">Terms & Conditions Agreement (Required)</p>
                      <div className="border border-gray-300 rounded-lg p-4 max-h-64 overflow-y-auto bg-white">
                        <div className="text-sm text-gray-700 space-y-4">
                          
                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Legal Certification</h4>
                            <p className="mb-2">I certify under penalty of perjury that:</p>
                            <ul className="list-disc ml-4 space-y-1">
                              <li>All information provided is true and accurate to the best of my knowledge</li>
                              <li>I have not exaggerated, omitted key facts, or made deliberate misrepresentations</li>
                              <li>I understand that false accusations may result in legal action against me</li>
                              <li>I have reviewed and agree to DNounce's Terms of Service and Content Policy</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Legal Consequences Warning</h4>
                            <p className="mb-2">I understand that false accusations may result in legal action for:</p>
                            <ul className="list-disc ml-4 space-y-1">
                              <li><strong>Defamation/Libel:</strong> Publishing false statements that damage reputation</li>
                              <li><strong>Intentional Infliction of Emotional Distress:</strong> Causing severe emotional harm</li>
                              <li><strong>Tortious Interference:</strong> Damaging business relationships or employment</li>
                              <li><strong>Filing False Reports:</strong> Submitting knowingly false information</li>
                              <li><strong>Harassment:</strong> Persistent false accusations</li>
                            </ul>
                            <p className="mt-2 font-medium">I acknowledge these potential legal consequences and certify my submission is truthful.</p>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Community Protection Notice</h4>
                            <p className="mb-2">I understand and acknowledge that:</p>
                            <ul className="list-disc ml-4 space-y-1">
                              <li>This platform exists to help community members warn and protect each other from potential harm</li>
                              <li>My submission is intended to serve the legitimate purpose of protecting others based on my genuine experience</li>
                              <li>I am not acting out of malice, revenge, or personal vendetta</li>
                              <li>I understand the significant legal responsibility that comes with this community protection mission</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Platform Disclaimers</h4>
                            <p className="mb-2">I understand and acknowledge that:</p>
                            <ul className="list-disc ml-4 space-y-1">
                              <li><strong>DNounce is not responsible for any legal action taken against me</strong> by defendants or third parties as a result of my submissions</li>
                              <li><strong>Defendants may pursue legal action directly against me</strong> for defamation, harassment, or other claims - DNounce cannot protect me from such actions</li>
                              <li><strong>DNounce serves only as moderators and intermediaries</strong> - they do not endorse content or guarantee accuracy</li>
                              <li>DNounce only verifies technical authenticity, not the truthfulness of claims</li>
                              <li>I am solely responsible for compliance with all applicable laws</li>
                            </ul>
                          </div>

                          <div>
                            <h4 className="font-semibold text-gray-900 mb-2">Defendant Legal Action Acknowledgment</h4>
                            <p className="mb-2">I specifically acknowledge that:</p>
                            <ul className="list-disc ml-4 space-y-1">
                              <li>Defendants may hire lawyers and sue me personally for my submissions</li>
                              <li>DNounce cannot defend me or protect me from such legal action</li>
                              <li>DNounce's role is limited to being moderators and technical intermediaries</li>
                              <li>I will be personally responsible for defending any legal challenges to my submissions</li>
                              <li>I understand the risks of potential litigation and accept full responsibility</li>
                            </ul>
                          </div>

                        </div>
                      </div>
                      <p className="mt-3 text-sm font-medium text-gray-900">
                        By checking this box, I acknowledge that I have read, understood, and agree to all terms above.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Submission */}
                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 flex items-center">
                    <Clock className="mr-2 h-4 w-4" />
                    Case will undergo 72-hour verification before publication
                  </div>
                  <div className="flex space-x-3">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setLocation('/')}
                      disabled={submitCaseMutation.isPending}
                      className="px-6 py-3"
                      data-testid="button-cancel-submit-case"
                    >
                      <X className="mr-2 h-4 w-4" />
                      Cancel
                    </Button>
                    <Button
                      type="submit"
                      disabled={submitCaseMutation.isPending}
                      className="bg-secondary text-white px-8 py-3 hover:bg-red-700 font-semibold"
                      data-testid="button-submit-case-form"
                    >
                      {submitCaseMutation.isPending ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Submitting...
                        </>
                      ) : (
                        'Submit Case'
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
