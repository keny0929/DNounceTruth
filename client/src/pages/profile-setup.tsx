import { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { User, ArrowRight, Shield } from 'lucide-react';
import { useLocation } from 'wouter';

interface ProfileSetupData {
  firstName: string;
  lastName: string;
  displayName: string;
  bio?: string;
  location?: string;
  preferredContactMethod: 'email' | 'platform';
}

export default function ProfileSetup() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [formData, setFormData] = useState<ProfileSetupData>({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    displayName: '',
    bio: '',
    location: '',
    preferredContactMethod: 'platform'
  });

  const updateProfileMutation = useMutation({
    mutationFn: async (data: ProfileSetupData) => {
      return apiRequest('/api/user/profile', {
        method: 'PUT',
        body: JSON.stringify(data),
        headers: {
          'Content-Type': 'application/json',
        },
      });
    },
    onSuccess: () => {
      setLocation('/');
    },
    onError: (error) => {
      console.error('Failed to update profile:', error);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    updateProfileMutation.mutate(formData);
  };

  const handleInputChange = (field: keyof ProfileSetupData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="bg-primary/10 p-3 rounded-full">
              <User className="h-8 w-8 text-primary" />
            </div>
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Complete Your Profile</h1>
          <p className="text-gray-600">
            Help us personalize your DNounce experience and protect your privacy
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="mr-2 h-5 w-5 text-primary" />
              Profile Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Alert className="bg-blue-50 border-blue-200 mb-6">
              <AlertDescription>
                <div className="text-sm text-blue-800">
                  <p className="font-medium mb-2">Privacy & Display Options:</p>
                  <ul className="list-disc ml-4 space-y-1">
                    <li><strong>Display Name:</strong> This is how you'll appear to other users (instead of your email)</li>
                    <li><strong>Profile Privacy:</strong> Your real name is never shared publicly</li>
                    <li><strong>Contact Method:</strong> Choose how defendants can reach you for responses</li>
                    <li><strong>Location:</strong> Optional - helps with relevant case visibility</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information */}
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    First Name *
                  </label>
                  <Input
                    required
                    value={formData.firstName}
                    onChange={(e) => handleInputChange('firstName', e.target.value)}
                    placeholder="Your first name"
                    data-testid="input-first-name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Last Name *
                  </label>
                  <Input
                    required
                    value={formData.lastName}
                    onChange={(e) => handleInputChange('lastName', e.target.value)}
                    placeholder="Your last name"
                    data-testid="input-last-name"
                  />
                </div>
              </div>

              {/* Display Name */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Display Name *
                </label>
                <Input
                  required
                  value={formData.displayName}
                  onChange={(e) => handleInputChange('displayName', e.target.value)}
                  placeholder="How you want to appear to other users (e.g., John D., Community Member, etc.)"
                  data-testid="input-display-name"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This replaces your email in the user dropdown and public interactions
                </p>
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Location (Optional)
                </label>
                <Input
                  value={formData.location}
                  onChange={(e) => handleInputChange('location', e.target.value)}
                  placeholder="City, State (helps with relevant case visibility)"
                  data-testid="input-location"
                />
              </div>

              {/* Bio */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Short Bio (Optional)
                </label>
                <Textarea
                  value={formData.bio}
                  onChange={(e) => handleInputChange('bio', e.target.value)}
                  placeholder="Brief description about yourself (visible on your public profile)"
                  rows={3}
                  data-testid="textarea-bio"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This helps establish credibility when submitting cases
                </p>
              </div>

              {/* Contact Preference */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Preferred Contact Method *
                </label>
                <div className="space-y-2">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="contactMethod"
                      value="platform"
                      checked={formData.preferredContactMethod === 'platform'}
                      onChange={(e) => handleInputChange('preferredContactMethod', e.target.value as 'email' | 'platform')}
                      className="mr-2"
                    />
                    <span className="text-sm">Platform Messages Only (More Private)</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="contactMethod"
                      value="email"
                      checked={formData.preferredContactMethod === 'email'}
                      onChange={(e) => handleInputChange('preferredContactMethod', e.target.value as 'email' | 'platform')}
                      className="mr-2"
                    />
                    <span className="text-sm">Email ({user.email})</span>
                  </label>
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  How defendants can contact you for responses to cases
                </p>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setLocation('/')}
                  disabled={updateProfileMutation.isPending}
                >
                  Skip for Now
                </Button>
                <Button
                  type="submit"
                  disabled={updateProfileMutation.isPending}
                  className="bg-primary text-white hover:bg-blue-700"
                  data-testid="button-complete-profile"
                >
                  {updateProfileMutation.isPending ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Saving...
                    </>
                  ) : (
                    <>
                      Complete Profile
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}