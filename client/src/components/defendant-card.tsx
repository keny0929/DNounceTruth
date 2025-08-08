import { Link } from "wouter";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { User, MapPin, Building2, ArrowRight } from "lucide-react";

interface DefendantCardProps {
  defendant: {
    id: string;
    name: string;
    email: string;
    organization?: string;
    location?: string;
    dnounceScore: string;
    totalCases: number;
    evidenceBasedCases: number;
    opinionBasedCases: number;
    profileImageUrl?: string;
  };
  className?: string;
}

export function DefendantCard({ defendant, className = "" }: DefendantCardProps) {
  const getScoreColor = (score: number) => {
    if (score >= 7) return "text-red-800 bg-red-100";
    if (score >= 4) return "text-yellow-800 bg-yellow-100";
    return "text-green-800 bg-green-100";
  };

  const scoreValue = parseFloat(defendant.dnounceScore || '0');

  return (
    <Card className={`hover:shadow-lg transition-shadow ${className}`} data-testid="defendant-card">
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4 flex-1 min-w-0">
            {/* Profile Image */}
            <div className="w-16 h-16 bg-gray-300 rounded-xl flex items-center justify-center flex-shrink-0">
              {defendant.profileImageUrl ? (
                <img
                  src={defendant.profileImageUrl}
                  alt={defendant.name}
                  className="w-16 h-16 rounded-xl object-cover"
                />
              ) : (
                <User className="text-gray-500 h-6 w-6" />
              )}
            </div>

            {/* Defendant Info */}
            <div className="min-w-0 flex-1">
              <h3 className="text-xl font-bold text-gray-900 mb-1" data-testid="defendant-name">
                {defendant.name}
              </h3>
              
              {defendant.organization && (
                <p className="text-gray-600 flex items-center mb-1" data-testid="defendant-organization">
                  <Building2 className="h-4 w-4 mr-2 flex-shrink-0" />
                  <span className="truncate">{defendant.organization}</span>
                </p>
              )}
              
              {defendant.location && (
                <p className="text-sm text-gray-500 flex items-center mb-2" data-testid="defendant-location">
                  <MapPin className="h-3 w-3 mr-1 flex-shrink-0" />
                  <span className="truncate">{defendant.location}</span>
                </p>
              )}

              {/* Case Statistics */}
              <div className="flex items-center space-x-4 text-sm">
                <span className="text-gray-900 font-medium" data-testid="total-cases">
                  {defendant.totalCases} case{defendant.totalCases !== 1 ? 's' : ''}
                </span>
                {defendant.evidenceBasedCases > 0 && (
                  <Badge className="bg-accent/10 text-accent text-xs" data-testid="evidence-based-count">
                    {defendant.evidenceBasedCases} Evidence
                  </Badge>
                )}
                {defendant.opinionBasedCases > 0 && (
                  <Badge className="bg-warning/10 text-warning text-xs" data-testid="opinion-based-count">
                    {defendant.opinionBasedCases} Opinion
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* DNounce Score */}
          <div className="text-center ml-4 flex-shrink-0">
            <div className={`text-2xl font-bold w-16 h-16 rounded-full flex items-center justify-center mb-1 ${getScoreColor(scoreValue)}`} data-testid="dnounce-score">
              {scoreValue.toFixed(1)}
            </div>
            <p className="text-xs text-gray-500">Score</p>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-4 pt-4 border-t border-gray-100">
          <Link href={`/defendant/${defendant.id}`}>
            <Button 
              variant="outline" 
              className="w-full group"
              data-testid="view-defendant-profile"
            >
              View Full Profile
              <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
