import { useState } from "react";
import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LocationAutocomplete } from "@/components/location-autocomplete";
import { DefendantCard } from "@/components/defendant-card";
import { Search, User, MapPin } from "lucide-react";
import { Link } from "wouter";

export default function SearchPage() {
  const [searchName, setSearchName] = useState("");
  const [searchLocation, setSearchLocation] = useState("");
  const [relationshipType, setRelationshipType] = useState("");
  const [hasSearched, setHasSearched] = useState(false);

  // Check for URL parameters on component mount
  React.useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const nameParam = urlParams.get('name');
    if (nameParam) {
      setSearchName(nameParam);
      setHasSearched(true);
    }
  }, []);

  const { data: defendants = [], isLoading, refetch } = useQuery({
    queryKey: ["/api/defendants/search", {
      name: searchName,
      location: searchLocation,
      relationshipType: relationshipType === "all" ? "" : relationshipType,
    }],
    enabled: hasSearched,
  });

  const handleSearch = () => {
    setHasSearched(true);
    refetch();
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
              <Link href="/">
                <Button variant="ghost" data-testid="nav-home">Home</Button>
              </Link>
              <Link href="/submit-case">
                <Button variant="ghost" data-testid="nav-submit">Submit Case</Button>
              </Link>
            </nav>

            <div className="flex items-center space-x-3">
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/api/login'}
                data-testid="button-login-search"
              >
                Login
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">Search Defendants</h1>
          <p className="text-xl text-gray-600">Find accountability records and case information</p>
        </div>

        {/* Search Filters */}
        <Card className="mb-8">
          <CardContent className="p-8">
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
              <Button 
                onClick={handleSearch}
                disabled={isLoading}
                data-testid="button-search-defendants"
              >
                <Search className="mr-2 h-4 w-4" />
                {isLoading ? "Searching..." : "Search Defendants"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Search Results */}
        {hasSearched && (
          <div>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Search Results
                {defendants && (
                  <span className="text-gray-500 font-normal ml-2">
                    ({defendants.length} {defendants.length === 1 ? 'result' : 'results'} found)
                  </span>
                )}
              </h2>
            </div>

            {isLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-gray-600">Searching defendants...</p>
              </div>
            ) : defendants && defendants.length > 0 ? (
              <div className="grid gap-6">
                {defendants.map((defendant: any, index: number) => (
                  <DefendantCard 
                    key={defendant.id || index} 
                    defendant={defendant} 
                    data-testid={`defendant-card-${index}`}
                  />
                ))}
              </div>
            ) : hasSearched ? (
              <Card>
                <CardContent className="text-center py-12">
                  <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">No defendants found</h3>
                  <p className="text-gray-600 mb-4">
                    Try adjusting your search criteria or check the spelling
                  </p>
                  <div className="space-y-2 text-sm text-gray-500">
                    <p>• Make sure names are spelled correctly</p>
                    <p>• Try searching with partial names</p>
                    <p>• Broaden your location search</p>
                    <p>• Consider different relationship types</p>
                  </div>
                </CardContent>
              </Card>
            ) : null}
          </div>
        )}

        {/* Example Notice when no search performed */}
        {!hasSearched && (
          <Card className="border-l-4 border-yellow-400 bg-yellow-50">
            <CardContent className="p-6">
              <div className="flex">
                <div className="text-yellow-400 mt-1 mr-3">⚠️</div>
                <div>
                  <p className="text-sm font-medium text-yellow-800 mb-1">Search to Find Real Cases</p>
                  <p className="text-sm text-yellow-700">
                    Use the search form above to find actual defendant profiles and accountability records. 
                    The example profile shown on the landing page is for demonstration purposes only.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}
