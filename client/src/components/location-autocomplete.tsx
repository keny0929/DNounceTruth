import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "./ui/input";
import { Card } from "./ui/card";
import { MapPin, X } from "lucide-react";

interface LocationSuggestion {
  id: string;
  city: string;
  state: string;
  neighborhood?: string;
  fullLocation: string;
}

interface LocationAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function LocationAutocomplete({ 
  value, 
  onChange, 
  placeholder = "City or neighborhood...",
  className = ""
}: LocationAutocompleteProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Sample location data for demonstration
  const sampleLocations: LocationSuggestion[] = [
    { id: "1", city: "New York", state: "NY", neighborhood: "Manhattan", fullLocation: "Manhattan, New York, NY" },
    { id: "2", city: "New York", state: "NY", neighborhood: "Brooklyn", fullLocation: "Brooklyn, New York, NY" },
    { id: "3", city: "New York", state: "NY", neighborhood: "Queens", fullLocation: "Queens, New York, NY" },
    { id: "4", city: "Queens", state: "NY", neighborhood: "Flushing", fullLocation: "Flushing, Queens, NY" },
    { id: "5", city: "Queens", state: "NY", neighborhood: "Astoria", fullLocation: "Astoria, Queens, NY" },
    { id: "6", city: "Los Angeles", state: "CA", neighborhood: "Hollywood", fullLocation: "Hollywood, Los Angeles, CA" },
    { id: "7", city: "Los Angeles", state: "CA", neighborhood: "Santa Monica", fullLocation: "Santa Monica, Los Angeles, CA" },
    { id: "8", city: "San Francisco", state: "CA", fullLocation: "San Francisco, CA" },
    { id: "9", city: "Chicago", state: "IL", fullLocation: "Chicago, IL" },
    { id: "10", city: "Miami", state: "FL", neighborhood: "South Beach", fullLocation: "South Beach, Miami, FL" },
  ];

  // Filter locations based on input
  const getFilteredLocations = (query: string): LocationSuggestion[] => {
    if (!query || query.length < 2) return [];
    
    const lowerQuery = query.toLowerCase().trim();
    
    return sampleLocations.filter(location => {
      const cityMatch = location.city.toLowerCase().includes(lowerQuery);
      const neighborhoodMatch = location.neighborhood?.toLowerCase().includes(lowerQuery);
      const fullMatch = location.fullLocation.toLowerCase().includes(lowerQuery);
      
      return cityMatch || neighborhoodMatch || fullMatch;
    }).slice(0, 8); // Limit to 8 results
  };

  const filteredLocations = getFilteredLocations(inputValue);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node) &&
        !inputRef.current?.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    setInputValue(newValue);
    onChange(newValue);
    setIsOpen(newValue.length >= 2);
  };

  const handleLocationSelect = (location: LocationSuggestion) => {
    setInputValue(location.fullLocation);
    onChange(location.fullLocation);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  const handleClear = () => {
    setInputValue("");
    onChange("");
    setIsOpen(false);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  return (
    <div className={`relative ${className}`}>
      <div className="relative">
        <Input
          ref={inputRef}
          value={inputValue}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => inputValue.length >= 2 && setIsOpen(true)}
          placeholder={placeholder}
          className="pr-10 border-2 border-gray-300 focus:border-primary"
          data-testid="location-autocomplete-input"
        />
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-1">
          {inputValue && (
            <button
              type="button"
              onClick={handleClear}
              className="text-gray-400 hover:text-gray-600 transition-colors"
              data-testid="location-clear-button"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <MapPin className="h-4 w-4 text-gray-400" />
        </div>
      </div>

      {/* Dropdown */}
      {isOpen && filteredLocations.length > 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto"
          data-testid="location-dropdown"
        >
          {filteredLocations.map((location, index) => (
            <button
              key={location.id}
              type="button"
              className="w-full px-4 py-3 text-left hover:bg-gray-50 flex items-start space-x-3 border-b border-gray-100 last:border-b-0 transition-colors"
              onClick={() => handleLocationSelect(location)}
              data-testid={`location-option-${index}`}
            >
              <MapPin className="h-4 w-4 text-gray-400 mt-0.5 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {location.fullLocation}
                </p>
                {location.neighborhood && (
                  <p className="text-xs text-gray-500">
                    {location.neighborhood} neighborhood in {location.city}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* No results */}
      {isOpen && inputValue.length >= 2 && filteredLocations.length === 0 && (
        <div
          ref={dropdownRef}
          className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg"
          data-testid="location-no-results"
        >
          <div className="px-4 py-3 text-center text-sm text-gray-500">
            <MapPin className="h-4 w-4 text-gray-300 mx-auto mb-2" />
            <p>No locations found for "{inputValue}"</p>
            <p className="text-xs mt-1">Try searching for a city or neighborhood name</p>
          </div>
        </div>
      )}
    </div>
  );
}
