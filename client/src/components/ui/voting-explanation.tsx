import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Vote, 
  CheckCircle, 
  XCircle, 
  Scale,
  Eye,
  Shield,
  AlertTriangle,
  Clock
} from "lucide-react";

export function VotingExplanation() {
  return (
    <Card className="border-2 border-blue-200 dark:border-blue-800">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
          <Vote className="h-6 w-6" />
          <span>What Are You Voting On?</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Main Question */}
        <div className="text-center p-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border">
          <h3 className="text-xl font-bold text-gray-800 dark:text-gray-200 mb-2">
            Should this case be deleted?
          </h3>
          <p className="text-gray-600 dark:text-gray-400">
            The defendant has requested deletion of this published case and participated in the debate process. You're deciding whether to grant their deletion request.
          </p>
        </div>

        {/* The Two Choices */}
        <div className="grid md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <div>
                <h4 className="font-bold text-green-700 dark:text-green-300 text-lg">KEEP PUBLISHED</h4>
                <p className="text-sm text-green-600 dark:text-green-400">Deny deletion request - case stays public</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <p className="font-medium text-gray-700 dark:text-gray-300">Vote KEEP when:</p>
              <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                  <span>The evidence appears credible and substantial</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                  <span>The accusations deserve public accountability</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                  <span>The public has a right to know about this conduct</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                  <span>The case could protect others from similar harm</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-3 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
              <XCircle className="h-8 w-8 text-red-500" />
              <div>
                <h4 className="font-bold text-red-700 dark:text-red-300 text-lg">GRANT DELETION</h4>
                <p className="text-sm text-red-600 dark:text-red-400">Approve deletion request - remove case</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <p className="font-medium text-gray-700 dark:text-gray-300">Vote GRANT DELETION when:</p>
              <ul className="text-sm space-y-2 text-gray-600 dark:text-gray-400">
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-red-500 rounded-full mt-2"></div>
                  <span>The evidence is weak, questionable, or insufficient</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-red-500 rounded-full mt-2"></div>
                  <span>The accusations appear frivolous or vindictive</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-red-500 rounded-full mt-2"></div>
                  <span>The case violates community standards</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="h-1.5 w-1.5 bg-red-500 rounded-full mt-2"></div>
                  <span>Keeping it public would cause unjust harm</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        <Separator />

        {/* Badge System Warning */}
        <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-lg border border-red-200 dark:border-red-800">
          <h3 className="font-semibold text-lg flex items-center space-x-2 text-red-700 dark:text-red-300 mb-3">
            <AlertTriangle className="h-5 w-5" />
            <span>Voter Quality Badge System</span>
          </h3>
          <div className="space-y-2 text-sm text-red-600 dark:text-red-400">
            <p><strong>5-Downvote Badge of Shame:</strong> Get 5+ downvotes on your explanation → automatic 1-year "⚠️ Low-Quality Voter" badge</p>
            <p><strong>33% Voter Trigger + Public Execution:</strong> If 33% of voters flag you + 50% public approval → permanent "CONVICTED Low-Quality Voter" badge</p>
            <p className="font-medium">Poor explanations damage your reputation permanently. Write thoughtful, detailed reasoning.</p>
          </div>
        </div>

        <Separator />

        {/* Escalation Process */}
        <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
          <h3 className="font-semibold text-lg flex items-center space-x-2 text-blue-700 dark:text-blue-300 mb-3">
            <Clock className="h-5 w-5" />
            <span>How Cases Enter Voting</span>
          </h3>
          <div className="space-y-2 text-sm text-blue-600 dark:text-blue-400">
            <p><strong>1. Verification (72 hours):</strong> AI analyzes evidence authenticity and classifies case</p>
            <p><strong>2. Plaintiff Notification (24 hours before publication):</strong> Plaintiff learns if case is Evidence-Based or Opinion-Based</p>
            <p><strong>3. Publication:</strong> Case is published and defendant receives notification</p>
            <p><strong>4. Deletion Request + Debate:</strong> Defendant must request deletion AND participate in debate with plaintiff</p>
            <p><strong>5. Evidence Submission (48 hours):</strong> Both parties submit all final evidence</p>
            <p><strong>6. Cooling Period (24 hours):</strong> Final preparation before voting begins</p>
            <p><strong>7. Community Voting (72 hours):</strong> You're deciding whether to grant the defendant's deletion request</p>
          </div>
        </div>

        <Separator />

        {/* Your Responsibility */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg flex items-center space-x-2">
            <Scale className="h-5 w-5" />
            <span>Your Responsibility as a Voter</span>
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
              <div className="flex items-center space-x-2 mb-3">
                <Eye className="h-5 w-5 text-blue-500" />
                <h4 className="font-medium text-blue-700 dark:text-blue-300">Voting Transparency</h4>
              </div>
              <p className="text-sm text-blue-600 dark:text-blue-400">
                People can see how you voted, but you can choose to remain anonymous. Your vote decision is always visible to maintain accountability.
              </p>
            </div>

            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800">
              <div className="flex items-center space-x-2 mb-3">
                <Shield className="h-5 w-5 text-purple-500" />
                <h4 className="font-medium text-purple-700 dark:text-purple-300">Explain Your Decision (Effectively Required)</h4>
              </div>
              <p className="text-sm text-purple-600 dark:text-purple-400">
                While technically optional, quality explanations are essential to avoid community downvotes. Poor or missing explanations lead to shame badges that damage your reputation permanently.
              </p>
            </div>
          </div>
        </div>

        <Separator />

        {/* Defendant Protections */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg flex items-center space-x-2">
            <Shield className="h-5 w-5" />
            <span>How This System Protects Defendants</span>
          </h3>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded border border-blue-200 dark:border-blue-800">
              <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Right to Respond</h4>
              <p className="text-sm text-blue-600 dark:text-blue-400">
                Defendants get 48 hours to publicly defend themselves before voting begins. They can present counter-evidence and challenge accusations directly.
              </p>
            </div>

            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded border border-green-200 dark:border-green-800">
              <h4 className="font-medium text-green-700 dark:text-green-300 mb-2">Evidence-Only Cases</h4>
              <p className="text-sm text-green-600 dark:text-green-400">
                No rumors or hearsay allowed. Cases require verifiable evidence, protecting defendants from baseless accusations.
              </p>
            </div>

            <div className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded border border-purple-200 dark:border-purple-800">
              <h4 className="font-medium text-purple-700 dark:text-purple-300 mb-2">Community Filter</h4>
              <p className="text-sm text-purple-600 dark:text-purple-400">
                The community can vote to drop weak cases. Frivolous or vindictive accusations get filtered out by public scrutiny.
              </p>
            </div>

            <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded border border-orange-200 dark:border-orange-800">
              <h4 className="font-medium text-orange-700 dark:text-orange-300 mb-2">Transparent Process</h4>
              <p className="text-sm text-orange-600 dark:text-orange-400">
                All votes and reasoning are public. Defendants can see exactly who voted against them and why, preventing secret persecution.
              </p>
            </div>
          </div>

          <div className="p-4 bg-gray-50 dark:bg-gray-900/20 rounded border">
            <p className="text-sm text-gray-700 dark:text-gray-300">
              <strong>Important:</strong> The voting system is designed to be a check against weak accusations, not a guilty verdict. 
              Defendants have multiple layers of protection including notification rights, response time, evidence requirements, and community oversight.
            </p>
          </div>
        </div>

        <Separator />

        {/* Impact */}
        <div className="space-y-4">
          <h3 className="font-semibold text-lg">The Impact of Your Vote</h3>
          
          <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded border border-yellow-200 dark:border-yellow-800">
            <div className="space-y-3">
              <p className="font-medium text-yellow-800 dark:text-yellow-200">You're helping to:</p>
              <ul className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                <li>• Determine what information deserves public accountability</li>
                <li>• Protect people from false or malicious accusations</li>
                <li>• Ensure evidence-based truth rises above rumors</li>
                <li>• Build a community standard for what constitutes credible accusations</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="p-4 bg-gradient-to-r from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-lg border text-center">
          <p className="font-medium text-gray-700 dark:text-gray-300">
            Remember: You're not deciding guilt or innocence - you're deciding whether this case deserves to remain in the public record.
          </p>
        </div>

      </CardContent>
    </Card>
  );
}