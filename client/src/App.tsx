import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Search from "@/pages/search";
import SubmitCase from "@/pages/submit-case";
import Activity from "@/pages/activity";
import DefendantProfile from "@/pages/defendant-profile";
import CaseDetail from "@/pages/case-detail";
import CaseConfirmation from "@/pages/case-confirmation";
import ProfileSetup from "@/pages/profile-setup";
import ProfilePlaintiff from "@/pages/profile-plaintiff";
import ProfileDefendant from "@/pages/profile-defendant";
import ProfileVoter from "@/pages/profile-voter";
import ProfileCommunity from "@/pages/profile-community";
import NotFound from "@/pages/not-found";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <>
          <Route path="/" component={Landing} />
          <Route path="/search" component={Search} />
          <Route path="/defendant/:id" component={DefendantProfile} />
          <Route path="/case/:id" component={CaseDetail} />
        </>
      ) : (
        <>
          <Route path="/" component={Home} />
          <Route path="/search" component={Search} />
          <Route path="/submit-case" component={SubmitCase} />
          <Route path="/activity" component={Activity} />
          <Route path="/defendant/:id" component={DefendantProfile} />
          <Route path="/case/:id" component={CaseDetail} />
          <Route path="/case-confirmation" component={CaseConfirmation} />
          <Route path="/profile-setup" component={ProfileSetup} />
          <Route path="/profile-plaintiff" component={ProfilePlaintiff} />
          <Route path="/profile-defendant" component={ProfileDefendant} />
          <Route path="/profile-voter" component={ProfileVoter} />
          <Route path="/profile-community" component={ProfileCommunity} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
