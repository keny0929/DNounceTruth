import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Vote, 
  Shield, 
  Users, 
  Clock, 
  CheckCircle, 
  XCircle, 
  Eye, 
  MessageSquare,
  TrendingUp,
  Lock,
  Scale
} from "lucide-react";

export function VotingExplanation() {
  return (
    <div className="space-y-6">
      <Card className="border-2 border-blue-200 dark:border-blue-800">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-blue-700 dark:text-blue-300">
            <Vote className="h-6 w-6" />
            <span>How DNounce Voting Works</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Left Column - The Process */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center space-x-2">
                <Clock className="h-5 w-5" />
                <span>The Voting Process</span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                  <div className="bg-blue-100 dark:bg-blue-900 rounded-full p-1">
                    <span className="text-xs font-bold text-blue-700 dark:text-blue-300 px-2">1</span>
                  </div>
                  <div>
                    <p className="font-medium">Case Published</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Evidence-based case goes live after verification</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                  <div className="bg-yellow-100 dark:bg-yellow-900 rounded-full p-1">
                    <span className="text-xs font-bold text-yellow-700 dark:text-yellow-300 px-2">2</span>
                  </div>
                  <div>
                    <p className="font-medium">48-Hour Discussion Period</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Plaintiff and defendant can debate publicly</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3 p-3 bg-gray-50 dark:bg-gray-900 rounded">
                  <div className="bg-green-100 dark:bg-green-900 rounded-full p-1">
                    <span className="text-xs font-bold text-green-700 dark:text-green-300 px-2">3</span>
                  </div>
                  <div>
                    <p className="font-medium">Voting Opens</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Community votes to keep or drop the case</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Why It Works */}
            <div className="space-y-4">
              <h3 className="font-semibold text-lg flex items-center space-x-2">
                <Shield className="h-5 w-5" />
                <span>Why This System Works</span>
              </h3>
              
              <div className="space-y-3">
                <div className="flex items-start space-x-3">
                  <Eye className="h-5 w-5 text-blue-500 mt-0.5" />
                  <div>
                    <p className="font-medium">100% Transparent</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Every vote is public with voter identity and reasoning</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Scale className="h-5 w-5 text-green-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Prevents Manipulation</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">No anonymous voting means no fake accounts or bots</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-3">
                  <Users className="h-5 w-5 text-purple-500 mt-0.5" />
                  <div>
                    <p className="font-medium">Community Accountability</p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Voters must explain their decisions publicly</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Three Discussion Threads */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Three-Thread Discussion System</span>
            </h3>
            
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="border border-red-200 dark:border-red-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Lock className="h-4 w-4 text-red-500" />
                    <span>Plaintiff vs Defendant</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Direct debate between accuser and accused
                  </p>
                  <Badge variant="outline" className="text-xs">
                    Locks during voting
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border border-blue-200 dark:border-blue-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <Vote className="h-4 w-4 text-blue-500" />
                    <span>Voter Reasoning</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Voters explain their decisions publicly
                  </p>
                  <Badge variant="default" className="text-xs">
                    Voters only create posts
                  </Badge>
                </CardContent>
              </Card>

              <Card className="border border-green-200 dark:border-green-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center space-x-2">
                    <TrendingUp className="h-4 w-4 text-green-500" />
                    <span>Public Discussion</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Open community discussion
                  </p>
                  <Badge variant="secondary" className="text-xs">
                    Popularity sorted
                  </Badge>
                </CardContent>
              </Card>
            </div>
          </div>

          <Separator />

          {/* Vote Requirements */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg">Voting Requirements</h3>
            
            <div className="grid md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <div className="flex items-center space-x-3 p-3 bg-green-50 dark:bg-green-900/20 rounded">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium text-green-700 dark:text-green-300">To Keep Case</p>
                    <p className="text-sm text-green-600 dark:text-green-400">Must provide detailed reasoning why case has merit</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3 p-3 bg-red-50 dark:bg-red-900/20 rounded">
                  <XCircle className="h-5 w-5 text-red-500" />
                  <div>
                    <p className="font-medium text-red-700 dark:text-red-300">To Drop Case</p>
                    <p className="text-sm text-red-600 dark:text-red-400">Must explain why case lacks evidence or merit</p>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded">
                  <h4 className="font-medium text-blue-700 dark:text-blue-300 mb-2">Decision Rules</h4>
                  <ul className="text-sm text-blue-600 dark:text-blue-400 space-y-1">
                    <li>• Minimum 9 votes required</li>
                    <li>• Simple majority wins</li>
                    <li>• All votes are permanent and public</li>
                    <li>• Voting closes after 7 days</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Why Join */}
          <div className="space-y-4">
            <h3 className="font-semibold text-lg text-center">Why Join DNounce?</h3>
            
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium text-blue-600 dark:text-blue-400">For Truth Seekers</h4>
                <ul className="text-sm space-y-2">
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-2"></div>
                    <span>Hold powerful people accountable with evidence</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-2"></div>
                    <span>No anonymous trolling or fake votes</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-blue-500 rounded-full mt-2"></div>
                    <span>Quality discussion rises to the top</span>
                  </li>
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="font-medium text-green-600 dark:text-green-400">For Fair Justice</h4>
                <ul className="text-sm space-y-2">
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                    <span>Defendants can respond and defend themselves</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                    <span>Evidence-based cases only, no rumors</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="h-1.5 w-1.5 bg-green-500 rounded-full mt-2"></div>
                    <span>Community decides what stays public</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

          <div className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg border">
            <p className="text-center font-medium text-gray-700 dark:text-gray-300">
              "DNounce combines the transparency of social media with the accountability of a courtroom"
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}