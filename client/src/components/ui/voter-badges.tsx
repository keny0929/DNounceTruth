import { Badge } from "@/components/ui/badge";
import { AlertTriangle, ShieldX } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

interface VoterBadgesProps {
  user: {
    lowQualityBadgeCount?: number;
    permanentBadges?: string[];
  };
  size?: 'sm' | 'md' | 'lg';
}

export function VoterBadges({ user, size = 'sm' }: VoterBadgesProps) {
  const { lowQualityBadgeCount = 0, permanentBadges = [] } = user;
  
  if (lowQualityBadgeCount === 0 && permanentBadges.length === 0) {
    return null;
  }

  const iconSize = size === 'sm' ? 'h-3 w-3' : size === 'md' ? 'h-4 w-4' : 'h-5 w-5';

  return (
    <TooltipProvider>
      <div className="flex items-center space-x-1">
        {/* Temporary Low-Quality Badges (5-downvote system) */}
        {lowQualityBadgeCount > 0 && (
          <Tooltip>
            <TooltipTrigger asChild>
              <Badge variant="destructive" className="text-xs">
                <AlertTriangle className={`${iconSize} mr-1`} />
                ⚠️ Low-Quality Voter
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>This voter has {lowQualityBadgeCount} active low-quality voting badge(s)</p>
              <p className="text-xs text-gray-400">
                Earned by receiving 5+ downvotes on voting explanations
              </p>
            </TooltipContent>
          </Tooltip>
        )}

        {/* Permanent Badges (33% + public execution system) */}
        {permanentBadges.map((badge, index) => (
          <Tooltip key={index}>
            <TooltipTrigger asChild>
              <Badge variant="outline" className="text-xs border-red-500 text-red-600">
                <ShieldX className={`${iconSize} mr-1`} />
                CONVICTED Low-Quality Voter
              </Badge>
            </TooltipTrigger>
            <TooltipContent>
              <p>Permanent badge applied by community vote</p>
              <p className="text-xs text-gray-400">
                Required 33% of voters + 50% public approval
              </p>
            </TooltipContent>
          </Tooltip>
        ))}
      </div>
    </TooltipProvider>
  );
}