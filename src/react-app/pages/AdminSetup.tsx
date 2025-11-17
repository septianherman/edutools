import { useState, useEffect } from 'react';
import { Shield, Settings, Users, Database, CheckCircle, AlertCircle, RefreshCw, Zap } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useNavigate } from 'react-router';

export default function AdminSetup() {
  const { user, refreshProfile } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [setupComplete, setSetupComplete] = useState(false);
  const [error, setError] = useState('');
  const [adminKey, setAdminKey] = useState('');
  const [adminStatus, setAdminStatus] = useState<any>(null);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const navigate = useNavigate();

  // Default admin key (you should change this in production)
  const DEFAULT_ADMIN_KEY = 'edutools-admin-2024';

  useEffect(() => {
    if (user) {
      checkAdminStatus();
    }
  }, [user]);

  const checkAdminStatus = async () => {
    setIsCheckingStatus(true);
    try {
      const response = await fetch('/api/admin/status');
      if (response.ok) {
        const data = await response.json();
        setAdminStatus(data);
      }
    } catch (error) {
      console.error('Failed to check admin status:', error);
    } finally {
      setIsCheckingStatus(false);
    }
  };

  const handleSetupAdmin = async () => {
    if (!user) {
      setError('Please login first');
      return;
    }

    if (adminKey !== DEFAULT_ADMIN_KEY) {
      setError('Invalid admin setup key');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ admin_key: adminKey }),
      });

      if (response.ok) {
        setSetupComplete(true);
        await refreshProfile();
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        const errorData = await response.text();
        setError(errorData || 'Failed to setup admin');
      }
    } catch (error) {
      console.error('Admin setup error:', error);
      setError('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleMakeMeAdmin = async () => {
    if (!user) {
      setError('Please login first');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/make-first-admin', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });

      if (response.ok) {
        setSetupComplete(true);
        await refreshProfile();
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        const errorData = await response.text();
        setError(errorData || 'Failed to setup admin');
      }
    } catch (error) {
      console.error('Admin setup error:', error);
      setError('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForceActivate = async () => {
    if (!user) {
      setError('Please login first');
      return;
    }

    if (adminKey !== DEFAULT_ADMIN_KEY) {
      setError('Invalid admin setup key');
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      const response = await fetch('/api/admin/force-activate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          admin_key: adminKey,
          force: true 
        }),
      });

      if (response.ok) {
        setSetupComplete(true);
        await refreshProfile();
        setTimeout(() => navigate('/dashboard'), 2000);
      } else {
        const errorData = await response.text();
        setError(errorData || 'Failed to activate admin');
      }
    } catch (error) {
      console.error('Admin activation error:', error);
      setError('Network error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  if (setupComplete) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-500/10 via-blue-500/10 to-purple-500/10 flex items-center justify-center">
        <Card className="max-w-md w-full text-center">
          <CardHeader>
            <div className="w-16 h-16 bg-gradient-to-r from-green-600 to-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-white" />
            </div>
            <CardTitle className="text-2xl text-green-700">
              Admin Setup Complete!
            </CardTitle>
            <CardDescription>
              You now have administrator privileges. Redirecting to dashboard...
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="w-full bg-green-200 rounded-full h-2">
                <div className="bg-green-600 h-2 rounded-full animate-pulse" style={{ width: '100%' }}></div>
              </div>
              <p className="text-sm text-green-600 font-medium">
                Welcome, Administrator!
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-500/10 via-gray-500/10 to-zinc-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="w-20 h-20 bg-gradient-to-r from-slate-600 to-gray-600 rounded-3xl flex items-center justify-center mx-auto mb-6">
            <Shield className="h-10 w-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-slate-700 to-gray-700 bg-clip-text text-transparent mb-4">
            Admin Setup
          </h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Configure administrator access for EduTools Pro management
          </p>
        </div>

        {/* Admin Status Card */}
        {adminStatus && (
          <div className="max-w-2xl mx-auto mb-6">
            <Card className="border-2 border-gray-200 bg-gradient-to-br from-gray-50 to-slate-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-gray-700">
                  <Database className="h-5 w-5" />
                  Current Admin Status
                  <Button
                    onClick={checkAdminStatus}
                    disabled={isCheckingStatus}
                    variant="outline"
                    size="sm"
                    className="ml-auto"
                  >
                    <RefreshCw className={`h-4 w-4 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                    Refresh
                  </Button>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="bg-white border border-gray-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">Your Profile:</p>
                    <p className="text-xs text-gray-600">
                      Email: {adminStatus.current_user?.email}<br/>
                      Role: {adminStatus.current_user?.profile?.role || 'user'}<br/>
                      Status: {adminStatus.current_user?.profile?.subscription_status || 'inactive'}
                    </p>
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-3">
                    <p className="text-sm font-medium text-gray-700 mb-1">
                      Total Admins: {adminStatus.admin_count}
                    </p>
                    {adminStatus.all_admins?.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {adminStatus.all_admins.map((admin: any, index: number) => (
                          <p key={index} className="text-xs text-gray-600">
                            {admin.email} ({admin.full_name})
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Setup Cards */}
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Quick Setup Card */}
          <Card className="border-2 border-blue-200 bg-gradient-to-br from-blue-50 to-indigo-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Settings className="h-5 w-5" />
                Quick Admin Setup
              </CardTitle>
              <CardDescription>
                Make yourself the first administrator (only works if no admin exists)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-blue-100 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-700">
                    <strong>Current User:</strong> {user?.email || 'Not logged in'}
                  </p>
                  {user && (
                    <p className="text-xs text-blue-600 mt-1">
                      This will grant administrator privileges to your account
                    </p>
                  )}
                </div>
                
                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <Button
                  onClick={handleMakeMeAdmin}
                  disabled={isLoading || !user}
                  className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                >
                  {isLoading ? 'Setting up...' : 'Make Me Admin'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Advanced Setup Card */}
          <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-purple-700">
                <Database className="h-5 w-5" />
                Advanced Setup
              </CardTitle>
              <CardDescription>
                Use admin setup key for secure administrator access
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Admin Setup Key
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter admin setup key"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="border-purple-200 focus:border-purple-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Contact system administrator for the setup key
                  </p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <Button
                  onClick={handleSetupAdmin}
                  disabled={isLoading || !user || !adminKey}
                  className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                >
                  {isLoading ? 'Setting up...' : 'Setup Admin Access'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Force Activate Admin Card */}
          <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-700">
                <Zap className="h-5 w-5" />
                Force Activate Admin
              </CardTitle>
              <CardDescription>
                Activate existing inactive admin with setup key (solves inactive admin issues)
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-green-100 border border-green-200 rounded-lg p-4">
                  <p className="text-sm text-green-700 mb-2">
                    <strong>Use this if you have an admin that's inactive:</strong>
                  </p>
                  <ul className="text-xs text-green-600 space-y-1">
                    <li>• Forces activation of admin privileges</li>
                    <li>• Updates subscription status to active</li>
                    <li>• Fixes database inconsistencies</li>
                    <li>• Safe to use multiple times</li>
                  </ul>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-700 mb-2 block">
                    Admin Setup Key (Required)
                  </label>
                  <Input
                    type="password"
                    placeholder="Enter admin setup key"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="border-green-200 focus:border-green-400"
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Key: edutools-admin-2024
                  </p>
                </div>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2">
                    <AlertCircle className="h-4 w-4 text-red-600" />
                    <p className="text-sm text-red-700">{error}</p>
                  </div>
                )}

                <Button
                  onClick={handleForceActivate}
                  disabled={isLoading || !user || !adminKey}
                  className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
                >
                  {isLoading ? 'Activating...' : 'Force Activate Admin'}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Info Card */}
          <Card className="bg-gray-50 border-gray-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-gray-700">
                <Users className="h-5 w-5" />
                Admin Privileges Include
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                  User management and subscription control
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                  System configuration and settings
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                  Access to all user data and analytics
                </li>
                <li className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-gray-400"></div>
                  Database management capabilities
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* Back Button */}
        <div className="text-center mt-8">
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="border-gray-300"
          >
            Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
