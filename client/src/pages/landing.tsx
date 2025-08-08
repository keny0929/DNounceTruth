import { useState } from "react";
import { Link } from "wouter";
import { Search, FileText, Shield, Clock, Users, Scale, Upload, Bot, Gavel, User, Calendar, MessageSquare, ShieldCheck, MapPin, Vote, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { LocationAutocomplete } from "@/components/location-autocomplete";
import { VotingExplanation } from "@/components/ui/voting-explanation";

export default function Landing() {
  const [searchName, setSearchName] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [relationshipType, setRelationshipType] = useState("");

  const scrollToSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="bg-gray-50 font-sans">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="bg-primary text-white w-10 h-10 rounded-lg flex items-center justify-center font-bold text-xl">
                D
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">DNounce</h1>
                <p className="text-xs text-gray-500 -mt-1">Evidence-Based Accountability</p>
              </div>
            </div>

            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <button 
                onClick={() => scrollToSection('search')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-search"
              >
                Search
              </button>
              <button 
                onClick={() => scrollToSection('how-it-works')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-how-it-works"
              >
                How It Works
              </button>
              <button 
                onClick={() => scrollToSection('voting')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-voting"
              >
                Voting
              </button>
              <button 
                onClick={() => scrollToSection('guidelines')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-guidelines"
              >
                Guidelines
              </button>
              <button 
                onClick={() => scrollToSection('legal-disclaimers')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-legal"
              >
                Legal
              </button>
              <button 
                onClick={() => scrollToSection('about')}
                className="text-gray-700 hover:text-primary transition-colors"
                data-testid="nav-about"
              >
                About
              </button>
            </nav>

            {/* Auth Buttons */}
            <div className="flex items-center space-x-3">
              <Button 
                variant="ghost" 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login"
              >
                Login
              </Button>
              <Button 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-signup"
              >
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary/5 to-accent/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Evidence-Based Individual Accountability
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-4xl mx-auto leading-relaxed">
            DNounce is a verified public accountability platform that exposes misconduct by individuals and small groups through community-driven investigation and AI-verified evidence.
          </p>
          
          {/* Primary CTAs */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
            <Button 
              size="lg"
              onClick={() => scrollToSection('search')}
              className="bg-primary text-white px-8 py-4 text-lg font-semibold hover:bg-blue-700 transition-all transform hover:scale-105 shadow-lg"
              data-testid="button-search-defendants"
            >
              <Search className="mr-2 h-5 w-5" />
              Search Defendants
            </Button>
            <Button 
              size="lg"
              variant="secondary"
              onClick={() => scrollToSection('submit')}
              className="bg-secondary text-white px-8 py-4 text-lg font-semibold hover:bg-red-700 transition-all transform hover:scale-105 shadow-lg"
              data-testid="button-submit-case"
            >
              <FileText className="mr-2 h-5 w-5" />
              Submit a Case
            </Button>
          </div>

          {/* Trust Indicators */}
          <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-500">
            <div className="flex items-center">
              <Shield className="text-accent mr-2 h-4 w-4" />
              AI-Verified Evidence
            </div>
            <div className="flex items-center">
              <Clock className="text-warning mr-2 h-4 w-4" />
              72-Hour Verification Period
            </div>
            <div className="flex items-center">
              <Users className="text-primary mr-2 h-4 w-4" />
              Community Voting
            </div>
            <div className="flex items-center">
              <Scale className="text-gray-600 mr-2 h-4 w-4" />
              Defendant Response Portal
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">How DNounce Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">A transparent, fair process that protects both plaintiffs and defendants while ensuring accountability</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Step 1 */}
            <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Upload className="text-primary h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-4">1. Submit Evidence</h3>
              <p className="text-gray-600">Upload verified evidence of misconduct. Our AI system analyzes evidence during a 72-hour verification period, then notifies you 24 hours before publication whether your case is Evidence-Based or Opinion-Based.</p>
            </div>

            {/* Step 2 */}
            <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="bg-warning/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Bot className="text-warning h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-4">2. AI Verification</h3>
              <p className="text-gray-600">Advanced AI analyzes evidence for authenticity. Cases are classified as "Evidence-Based" or "Opinion-Based" with appropriate anonymity options.</p>
            </div>

            {/* Step 3 */}
            <div className="text-center p-8 rounded-2xl border border-gray-200 hover:shadow-lg transition-shadow">
              <div className="bg-accent/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6">
                <Vote className="text-accent h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold mb-4">3. Community Voting</h3>
              <p className="text-gray-600">Cases are published after verification and plaintiff notification. Community voting occurs only if a defendant requests deletion, participates in debate, and both parties submit evidence during a 48-hour window.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Search Interface */}
      <section id="search" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Search Defendants</h2>
            <p className="text-xl text-gray-600">Find accountability records and case information</p>
          </div>

          {/* Search Filters */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8 mb-8">
            <div className="grid md:grid-cols-3 gap-6">
              {/* Name Search */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                <Input
                  placeholder="Enter defendant name..."
                  value={searchName}
                  onChange={(e) => setSearchName(e.target.value)}
                  data-testid="input-search-name"
                  className="border-2 border-gray-300 focus:border-primary"
                />
              </div>

              {/* Relationship Type */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Type</label>
                <Select value={relationshipType} onValueChange={setRelationshipType}>
                  <SelectTrigger data-testid="select-relationship-type" className="border-2 border-gray-300 focus:border-primary">
                    <SelectValue placeholder="All Types" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Types</SelectItem>
                    <SelectItem value="employer-employee">Employer/Employee</SelectItem>
                    <SelectItem value="teacher-student">Teacher/Student</SelectItem>
                    <SelectItem value="professional-services">Professional Services</SelectItem>
                    <SelectItem value="personal-relationship">Personal Relationship</SelectItem>
                    <SelectItem value="public-figure">Public Figure</SelectItem>
                    <SelectItem value="other">Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Smart Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Location</label>
                <LocationAutocomplete
                  value={searchLocation}
                  onChange={setSearchLocation}
                  placeholder="City or neighborhood..."
                />
                <p className="text-xs text-gray-500 mt-1">Type city name to see neighborhoods, or neighborhood to see full location</p>
              </div>
            </div>
            
            <div className="mt-6 flex justify-center">
              <Link href="/search">
                <Button data-testid="button-search-defendants">
                  <Search className="mr-2 h-4 w-4" />
                  Search Defendants
                </Button>
              </Link>
            </div>
          </div>

          {/* Example Defendant Profile */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 overflow-hidden">
            {/* Example Disclaimer */}
            <Alert className="bg-yellow-50 border-l-4 border-yellow-400 rounded-none">
              <AlertDescription className="flex">
                <div className="flex items-start">
                  <div className="text-yellow-400 mt-1 mr-3">⚠️</div>
                  <div>
                    <p className="text-sm font-medium text-yellow-800">EXAMPLE ONLY - NOT REAL DATA</p>
                    <p className="text-sm text-yellow-700">This is a demonstration of how defendant profiles appear on DNounce</p>
                  </div>
                </div>
              </AlertDescription>
            </Alert>

            {/* Profile Header */}
            <div className="p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="w-20 h-20 bg-gray-300 rounded-xl flex items-center justify-center">
                    <User className="text-gray-500 h-8 w-8" />
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900" data-testid="text-defendant-name">John Example</h3>
                    <p className="text-gray-600" data-testid="text-defendant-organization">Software Manager at TechCorp Inc.</p>
                    <p className="text-sm text-gray-500 flex items-center">
                      <MapPin className="h-3 w-3 mr-1" />
                      San Francisco, CA
                    </p>
                  </div>
                </div>
                
                {/* DNounce Score */}
                <div className="text-center">
                  <div className="bg-red-100 text-red-800 text-3xl font-bold w-20 h-20 rounded-full flex items-center justify-center mb-2">
                    3.2
                  </div>
                  <p className="text-sm font-medium text-gray-600">DNounce Score</p>
                  <p className="text-xs text-gray-500">Based on 8 cases</p>
                </div>
              </div>

              {/* Case Statistics */}
              <div className="bg-gray-50 rounded-xl p-6 mb-6">
                <h4 className="font-semibold text-gray-900 mb-4">Case Breakdown</h4>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold text-gray-900" data-testid="text-total-cases">8</div>
                    <p className="text-sm text-gray-600">Total Cases</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-accent" data-testid="text-evidence-based">5</div>
                    <p className="text-sm text-gray-600">Evidence-Based</p>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-warning" data-testid="text-opinion-based">3</div>
                    <p className="text-sm text-gray-600">Opinion-Based</p>
                  </div>
                </div>
              </div>

              {/* Recent Cases */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Recent Cases</h4>
                <div className="space-y-4">
                  {/* Evidence-Based Case */}
                  <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium text-gray-900">Workplace Harassment Documentation</h5>
                      <Badge className="bg-accent/10 text-accent">EVIDENCE-BASED</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Verified email exchanges and documented incidents of inappropriate workplace behavior...</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          Dec 15, 2024
                        </span>
                        <span className="flex items-center">
                          <MessageSquare className="mr-1 h-3 w-3" />
                          24 comments
                        </span>
                        <span className="flex items-center">
                          <ShieldCheck className="mr-1 h-3 w-3 text-accent" />
                          AI Verified
                        </span>
                      </div>
                      <Button variant="link" className="text-primary hover:text-blue-700 text-sm font-medium p-0">
                        View Case
                      </Button>
                    </div>
                  </div>

                  {/* Opinion-Based Case */}
                  <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex justify-between items-start mb-2">
                      <h5 className="font-medium text-gray-900">Management Style Concerns</h5>
                      <Badge className="bg-warning/10 text-warning">OPINION-BASED</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">Personal account of micromanagement and team communication issues...</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-xs text-gray-500">
                        <span className="flex items-center">
                          <Calendar className="mr-1 h-3 w-3" />
                          Dec 10, 2024
                        </span>
                        <span className="flex items-center">
                          <MessageSquare className="mr-1 h-3 w-3" />
                          12 comments
                        </span>
                        <span className="flex items-center">
                          <User className="mr-1 h-3 w-3" />
                          By: Sarah M.
                        </span>
                      </div>
                      <Button variant="link" className="text-primary hover:text-blue-700 text-sm font-medium p-0">
                        View Case
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Voting Explanation Section */}
      <section id="voting" className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Community Voting</h2>
            <p className="text-xl text-gray-600">Fair and transparent community moderation through public voting</p>
          </div>
          
          <VotingExplanation />
        </div>
      </section>

      {/* Case Submission Flow */}
      <section id="submit" className="py-20 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Submit a Case</h2>
            <p className="text-xl text-gray-600">Report misconduct with evidence-based accountability</p>
          </div>

          <div className="bg-white border border-gray-200 rounded-2xl shadow-sm p-8">
            {/* Verification Process Notice */}
            <Alert className="bg-blue-50 border border-blue-200 mb-8">
              <AlertDescription>
                <h3 className="font-semibold text-blue-900 mb-2">Verification Process</h3>
                <div className="text-sm text-blue-800 space-y-1">
                  <p>• <strong>72-hour verification period:</strong> AI analyzes evidence for authenticity and classification</p>
                  <p>• <strong>24-hour plaintiff notification:</strong> You learn if your case is Evidence-Based or Opinion-Based</p>
                  <p>• <strong>Publication:</strong> Cases are published and defendant receives notification</p>
                  <p>• <strong>Deletion process:</strong> Defendant can request deletion and must participate in debate</p>
                  <p>• <strong>Evidence submission:</strong> 48-hour period for both parties to submit final evidence</p>
                  <p>• <strong>Community voting:</strong> 72-hour voting period with 24-hour cooling period beforehand</p>
                  <p>• <strong>Anonymity options:</strong> Available for evidence-based cases only</p>
                </div>
              </AlertDescription>
            </Alert>

            <form>
              {/* Defendant Information */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Defendant Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Full Name *</label>
                    <Input required data-testid="input-defendant-name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Contact Email *</label>
                    <Input type="email" required data-testid="input-defendant-email" />
                    <p className="text-xs text-gray-500 mt-1">Required for defendant notification</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Organization/Company</label>
                    <Input data-testid="input-defendant-organization" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relationship Type *</label>
                    <Select required>
                      <SelectTrigger data-testid="select-case-relationship-type">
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
              </div>

              {/* Case Details */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Case Details</h3>
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Case Summary *</label>
                    <Textarea 
                      required 
                      rows={4} 
                      placeholder="Provide a clear summary of the misconduct..."
                      data-testid="textarea-case-summary"
                    />
                  </div>
                </div>
              </div>

              {/* Evidence Upload */}
              <div className="mb-8">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Evidence Upload</h3>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-primary transition-colors">
                  <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-lg font-medium text-gray-700 mb-2">Upload Evidence Files</p>
                  <p className="text-sm text-gray-500 mb-4">Drag and drop files or click to browse</p>
                  <p className="text-xs text-gray-400">Supported: Images, PDFs, Audio, Video, Documents</p>
                  <Input type="file" multiple className="hidden" data-testid="input-evidence-files" />
                </div>
                <Alert className="mt-4 bg-gray-50">
                  <AlertDescription>
                    <p className="text-sm text-gray-700 font-medium mb-2">Evidence Quality Notice:</p>
                    <p className="text-sm text-gray-600">High-quality evidence (verified documents, recordings, communications) will be classified as "Evidence-Based" and may qualify for anonymous submission. Personal accounts without supporting documentation will be classified as "Opinion-Based" and require identification.</p>
                  </AlertDescription>
                </Alert>
              </div>

              {/* Legal Certification */}
              <div className="border-t border-gray-200 pt-6 space-y-6">
                {/* Truth Certification */}
                <div className="bg-gray-50 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1"
                      data-testid="checkbox-legal-certification"
                    />
                    <div className="text-sm text-gray-700">
                      <p className="font-medium mb-2">Legal Certification (Required)</p>
                      <p>I certify under penalty of perjury that:</p>
                      <ul className="list-disc ml-4 mt-2 space-y-1">
                        <li>All information provided is true and accurate to the best of my knowledge</li>
                        <li>I have not exaggerated, omitted key facts, or made deliberate misrepresentations</li>
                        <li>I understand that false accusations may result in legal action against me</li>
                        <li>I have reviewed and agree to DNounce's Terms of Service and Content Policy</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Legal Consequences Warning */}
                <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1"
                      data-testid="checkbox-legal-warning"
                    />
                    <div className="text-sm text-gray-700">
                      <p className="font-medium mb-2">Legal Consequences Warning (Required)</p>
                      <p className="mb-2">I understand that false accusations may result in legal action for:</p>
                      <ul className="list-disc ml-4 space-y-1 text-xs">
                        <li><strong>Defamation/Libel:</strong> Publishing false statements that damage reputation</li>
                        <li><strong>Intentional Infliction of Emotional Distress:</strong> Causing severe emotional harm</li>
                        <li><strong>Tortious Interference:</strong> Damaging business relationships or employment</li>
                        <li><strong>Filing False Reports:</strong> Submitting knowingly false information</li>
                        <li><strong>Harassment:</strong> Persistent false accusations</li>
                      </ul>
                      <p className="mt-2 font-medium">I acknowledge these potential legal consequences and certify my submission is truthful.</p>
                    </div>
                  </div>
                </div>

                {/* Community Protection Notice */}
                <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      data-testid="checkbox-community-protection"
                    />
                    <div className="text-sm text-blue-800">
                      <p className="font-medium mb-2">Community Protection Notice (Required)</p>
                      <p className="mb-2">I understand and acknowledge that:</p>
                      <ul className="list-disc ml-4 space-y-1">
                        <li>This platform exists to help community members warn and protect each other from potential harm</li>
                        <li>My submission is intended to serve the legitimate purpose of protecting others based on my genuine experience</li>
                        <li>I am not acting out of malice, revenge, or personal vendetta</li>
                        <li>I understand the significant legal responsibility that comes with this community protection mission</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Platform Disclaimers Checkbox */}
                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                      data-testid="checkbox-platform-disclaimers"
                    />
                    <div className="text-sm text-red-800">
                      <p className="font-medium mb-2">Platform Disclaimers (Required)</p>
                      <p className="mb-2">I understand and acknowledge that:</p>
                      <ul className="list-disc ml-4 space-y-1">
                        <li><strong>DNounce is not responsible for any legal action taken against me</strong> by defendants or third parties as a result of my submissions</li>
                        <li><strong>Defendants may pursue legal action directly against me</strong> for defamation, harassment, or other claims - DNounce cannot protect me from such actions</li>
                        <li><strong>DNounce serves only as moderators and intermediaries</strong> - they do not endorse content or guarantee accuracy</li>
                        <li>DNounce only verifies technical authenticity, not the truthfulness of claims</li>
                        <li>I am solely responsible for compliance with all applicable laws</li>
                      </ul>
                    </div>
                  </div>
                </div>

                {/* Defendant Legal Action Checkbox */}
                <div className="bg-red-50 border border-red-300 p-4 rounded-lg">
                  <div className="flex items-start space-x-3">
                    <input 
                      type="checkbox" 
                      required 
                      className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                      data-testid="checkbox-defendant-action"
                    />
                    <div className="text-sm text-red-800">
                      <p className="font-medium mb-2">Defendant Legal Action Acknowledgment (Required)</p>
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

                <div className="flex items-center justify-between">
                  <div className="text-sm text-gray-600 flex items-center">
                    <Clock className="mr-2 h-4 w-4" />
                    Case will undergo 72-hour verification + 24-hour plaintiff notification before publication
                  </div>
                  <div className="flex space-x-3">
                    <Button 
                      type="button"
                      variant="outline" 
                      className="px-6 py-3"
                      onClick={() => {
                        // Reset form or scroll to top
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      data-testid="button-cancel-case-form"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      className="bg-secondary text-white px-8 py-3 hover:bg-red-700 font-semibold"
                      data-testid="button-submit-case-form"
                    >
                      Submit Case
                    </Button>
                  </div>
                </div>
              </div>
            </form>
          </div>
        </div>
      </section>

      {/* Guidelines Section */}
      <section id="guidelines" className="py-20 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Community Guidelines</h2>
            <p className="text-xl text-gray-600">Fair, transparent standards for evidence-based accountability</p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Evidence Standards */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="flex items-center mb-6">
                <div className="bg-accent/10 w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                  <Shield className="text-accent h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Evidence Standards</h3>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Verifiable documents, communications, recordings</span>
                </li>
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Timestamped and metadata-preserved files</span>
                </li>
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Multiple corroborating sources when possible</span>
                </li>
                <li className="flex items-start">
                  <div className="text-red-500 mt-1 mr-3 text-sm">✗</div>
                  <span>No fabricated or manipulated content</span>
                </li>
              </ul>
            </div>

            {/* Community Standards */}
            <div className="bg-white rounded-xl p-8 border border-gray-200">
              <div className="flex items-center mb-6">
                <div className="bg-primary/10 w-12 h-12 rounded-lg flex items-center justify-center mr-4">
                  <Users className="text-primary h-6 w-6" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900">Community Standards</h3>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Focus on behavior and conduct, not personal attacks</span>
                </li>
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Constructive discussion and fact-based commentary</span>
                </li>
                <li className="flex items-start">
                  <div className="text-accent mt-1 mr-3 text-sm">✓</div>
                  <span>Respect defendant's right to response</span>
                </li>
                <li className="flex items-start">
                  <div className="text-red-500 mt-1 mr-3 text-sm">✗</div>
                  <span>No harassment, doxxing, or vigilante actions</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Legal Disclaimers Section - Checkbox Format */}
      <section className="py-16 bg-red-50 border-t border-red-200" id="legal-disclaimers">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <AlertTriangle className="h-12 w-12 text-red-600 mx-auto mb-4" />
            <h2 className="text-3xl font-bold text-red-900 mb-4">Legal Acknowledgment Required</h2>
            <p className="text-lg text-red-700">
              Please read and acknowledge these important legal notices before using DNounce
            </p>
          </div>

          <div className="bg-white p-8 rounded-lg border border-red-200 space-y-6">
            {/* User Responsibilities Checkbox */}
            <div className="border-b border-gray-200 pb-6">
              <div className="flex items-start space-x-3">
                <input 
                  type="checkbox" 
                  required 
                  className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  data-testid="checkbox-user-responsibilities"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                    <Scale className="h-5 w-5 mr-2" />
                    I acknowledge my legal responsibilities (Required)
                  </h3>
                  <ul className="space-y-2 text-sm text-red-800">
                    <li>• I must certify all information under penalty of perjury</li>
                    <li>• I understand false accusations may result in defamation liability and legal action against me</li>
                    <li>• My intent is to warn and protect others from potential harm based on genuine experience</li>
                    <li>• I assume full legal responsibility for my submissions and any consequences</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Platform Disclaimers Checkbox */}
            <div className="border-b border-gray-200 pb-6">
              <div className="flex items-start space-x-3">
                <input 
                  type="checkbox" 
                  required 
                  className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  data-testid="checkbox-platform-disclaimers"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                    <ShieldCheck className="h-5 w-5 mr-2" />
                    I understand platform disclaimers (Required)
                  </h3>
                  <ul className="space-y-2 text-sm text-red-800">
                    <li>• <strong>DNounce is not responsible for any legal action taken against me</strong> by defendants or third parties</li>
                    <li>• <strong>Defendants may pursue legal action directly against me</strong> for defamation, harassment, or other claims</li>
                    <li>• <strong>DNounce serves only as moderators and intermediaries</strong> - they do not endorse content or guarantee accuracy</li>
                    <li>• DNounce only verifies technical authenticity, not the truthfulness of claims</li>
                    <li>• I am solely responsible for compliance with all applicable laws</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Defendant Legal Action Checkbox */}
            <div>
              <div className="flex items-start space-x-3">
                <input 
                  type="checkbox" 
                  required 
                  className="mt-1 h-4 w-4 text-red-600 focus:ring-red-500 border-gray-300 rounded"
                  data-testid="checkbox-defendant-action"
                />
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-red-900 mb-3 flex items-center">
                    <Gavel className="h-5 w-5 mr-2" />
                    I understand defendants may take legal action (Required)
                  </h3>
                  <div className="space-y-2 text-sm text-red-800">
                    <p>I specifically acknowledge that:</p>
                    <ul className="space-y-1 ml-4">
                      <li>• Defendants may hire lawyers and sue me personally for my submissions</li>
                      <li>• DNounce cannot defend me or protect me from such legal action</li>
                      <li>• DNounce's role is limited to being moderators and technical intermediaries</li>
                      <li>• I will be personally responsible for defending any legal challenges to my submissions</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className="text-sm text-red-700 font-medium">
              By checking all boxes above, you confirm understanding of these legal responsibilities and platform limitations.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Company Info */}
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="bg-primary text-white w-8 h-8 rounded-lg flex items-center justify-center font-bold">D</div>
                <span className="text-xl font-bold">DNounce</span>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed">Evidence-based individual accountability through community-driven investigation and AI verification.</p>
            </div>

            {/* Platform */}
            <div>
              <h4 className="font-semibold mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><button onClick={() => scrollToSection('search')} className="hover:text-white transition-colors">Search Defendants</button></li>
                <li><button onClick={() => scrollToSection('submit')} className="hover:text-white transition-colors">Submit Evidence</button></li>
                <li><button onClick={() => scrollToSection('how-it-works')} className="hover:text-white transition-colors">How It Works</button></li>
                <li><button onClick={() => scrollToSection('guidelines')} className="hover:text-white transition-colors">Guidelines</button></li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li><button onClick={() => scrollToSection('legal-disclaimers')} className="hover:text-white transition-colors">Legal Disclaimers</button></li>
                <li><a href="#" className="hover:text-white transition-colors">Terms of Service</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Content Policy</a></li>
              </ul>
            </div>

            {/* Security */}
            <div>
              <h4 className="font-semibold mb-4">Secure Communication</h4>
              <ul className="space-y-2 text-sm text-gray-300">
                <li className="flex items-center">
                  <Shield className="mr-2 h-4 w-4" />
                  PGP Key Available
                </li>
                <li className="flex items-center">
                  <Shield className="mr-2 h-4 w-4" />
                  Signal: @DNounce
                </li>
                <li className="flex items-center">
                  <Shield className="mr-2 h-4 w-4" />
                  Tor Mirror Available
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-700 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">© 2024 DNounce. All rights reserved.</p>
            <p className="text-gray-400 text-sm mt-2 md:mt-0">Building accountability through evidence and transparency.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
