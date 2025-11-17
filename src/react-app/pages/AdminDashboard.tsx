import { useState, useEffect } from 'react';
import { Shield, Users, Database, Activity, Settings, TrendingUp, CreditCard, AlertTriangle, Download, RefreshCw, Plus, Edit, Trash2, Gift, Copy, Menu, X } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useNavigate } from 'react-router';
import PlanForm from '@/react-app/components/PlanForm';

interface AdminStats {
  total_users: number;
  active_subscriptions: number;
  total_quizzes: number;
  total_assessments: number;
  recent_activity: any[];
}

interface UserProfile {
  id: number;
  user_id: string;
  email: string;
  full_name: string;
  role: string;
  subscription_status: string;
  subscription_type?: string;
  subscription_start_date?: string;
  subscription_end_date?: string;
  created_at: string;
}

interface SubscriptionPlan {
  id: number;
  name: string;
  description?: string;
  plan_type: string;
  duration_months: number;
  price: number;
  currency: string;
  features?: string;
  custom_menu?: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

interface VoucherData {
  id: number;
  code: string;
  type: string;
  discount_percentage?: number;
  discount_amount?: number;
  plan_type?: string;
  is_active: boolean;
  usage_limit?: number;
  used_count: number;
  expires_at?: string;
  created_at: string;
}

export default function AdminDashboard() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [searchEmail, setSearchEmail] = useState('');
  const [updateUserId, setUpdateUserId] = useState('');
  const [newSubscriptionStatus, setNewSubscriptionStatus] = useState('active');
  const [selectedPlanForUpdate, setSelectedPlanForUpdate] = useState('');
  const [editingPlan, setEditingPlan] = useState<SubscriptionPlan | null>(null);
  const [showPlanForm, setShowPlanForm] = useState(false);
  const [voucherGeneration, setVoucherGeneration] = useState({
    plan_id: '',
    count: 1,
    expires_days: 30,
    discount_type: 'percentage' as 'percentage' | 'free',
    discount_value: 100
  });
  const [generatedVouchers, setGeneratedVouchers] = useState<any[]>([]);
  const [activeVouchers, setActiveVouchers] = useState<VoucherData[]>([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!isAdmin()) {
      navigate('/dashboard');
      return;
    }
    fetchAdminData();
  }, []);

  const fetchAdminData = async () => {
    setLoading(true);
    try {
      const [statsRes, usersRes, plansRes, vouchersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users'),
        fetch('/api/admin/subscription-plans'),
        fetch('/api/admin/vouchers')
      ]);

      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setStats(statsData);
      }

      if (usersRes.ok) {
        const usersData = await usersRes.json();
        setUsers(usersData.users || []);
      }

      if (plansRes.ok) {
        const plansData = await plansRes.json();
        setPlans(plansData.plans || []);
      }

      if (vouchersRes.ok) {
        const vouchersData = await vouchersRes.json();
        setActiveVouchers(vouchersData.vouchers || []);
      }
    } catch (error) {
      console.error('Failed to fetch admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateUserSubscriptionWithPlan = async (userId: string, status: string, plan?: SubscriptionPlan) => {
    try {
      let subscriptionType = null;
      let startDate = null;
      let endDate = null;

      if (status === 'active' && plan) {
        const start = new Date();
        const end = new Date();
        
        // Set subscription type based on duration
        if (plan.duration_months === 1) {
          subscriptionType = 'monthly';
          end.setMonth(end.getMonth() + 1);
        } else if (plan.duration_months === 3) {
          subscriptionType = 'quarterly';
          end.setMonth(end.getMonth() + 3);
        } else if (plan.duration_months === 12) {
          subscriptionType = 'yearly';
          end.setFullYear(end.getFullYear() + 1);
        } else {
          subscriptionType = 'custom';
          end.setMonth(end.getMonth() + plan.duration_months);
        }

        startDate = start.toISOString();
        endDate = end.toISOString();
      }

      const response = await fetch('/api/admin/users/subscription', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          subscription_status: status,
          subscription_type: subscriptionType,
          subscription_start_date: startDate,
          subscription_end_date: endDate
        })
      });

      if (response.ok) {
        await fetchAdminData();
        alert(`User subscription updated successfully! ${plan ? `Activated ${plan.name} for ${plan.duration_months} months.` : ''}`);
      } else {
        alert('Failed to update user subscription');
      }
    } catch (error) {
      console.error('Update error:', error);
      alert('Error updating user subscription');
    }
  };

  const makeUserAdmin = async (userId: string) => {
    try {
      const response = await fetch('/api/admin/users/role', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: userId,
          role: 'admin'
        })
      });

      if (response.ok) {
        await fetchAdminData();
        alert('User has been granted admin privileges!');
      } else {
        alert('Failed to update user role');
      }
    } catch (error) {
      console.error('Role update error:', error);
      alert('Error updating user role');
    }
  };

  const exportUserData = async () => {
    try {
      const response = await fetch('/api/admin/export/users');
      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `users_export_${new Date().toISOString().split('T')[0]}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      }
    } catch (error) {
      console.error('Export error:', error);
      alert('Failed to export user data');
    }
  };

  const handleSavePlan = async (planData: any) => {
    try {
      const url = editingPlan ? `/api/admin/subscription-plans/${editingPlan.id}` : '/api/admin/subscription-plans';
      const method = editingPlan ? 'PUT' : 'POST';
      
      console.log('Saving plan:', { 
        url, 
        method, 
        planData, 
        editingPlan: editingPlan ? { id: editingPlan.id, name: editingPlan.name } : null 
      });
      
      // Validate data before sending
      if (!planData.name || !planData.plan_type || !planData.duration_months || planData.price === undefined) {
        console.error('Invalid plan data:', planData);
        alert('Please fill in all required fields');
        return;
      }

      const requestBody = JSON.stringify(planData);
      console.log('Request body:', requestBody);
      
      const response = await fetch(url, {
        method: method,
        headers: { 'Content-Type': 'application/json' },
        body: requestBody,
      });

      console.log('Response status:', response.status);
      console.log('Response headers:', Object.fromEntries(response.headers.entries()));
      
      if (response.ok) {
        const result = await response.json();
        console.log('Save successful:', result);
        await fetchAdminData();
        setShowPlanForm(false);
        setEditingPlan(null);
        alert(editingPlan ? 'Plan updated successfully!' : 'Plan created successfully!');
      } else {
        const errorText = await response.text();
        console.error('Save failed response text:', errorText);
        
        let errorData;
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          errorData = { error: errorText };
        }
        
        console.error('Save failed parsed:', errorData);
        alert(errorData.error || errorData.details || (editingPlan ? 'Failed to update plan' : 'Failed to create plan'));
      }
    } catch (error) {
      console.error('Plan save error:', error);
      alert(editingPlan ? 'Error updating plan: ' + (error instanceof Error ? error.message : String(error)) : 'Error creating plan');
    }
  };

  const handleDeletePlan = async (planId: number) => {
    if (!confirm('Are you sure you want to delete this subscription plan?')) return;
    
    try {
      const response = await fetch(`/api/admin/subscription-plans/${planId}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        await fetchAdminData();
        alert('Plan deleted successfully!');
      } else {
        alert('Failed to delete plan');
      }
    } catch (error) {
      console.error('Delete error:', error);
      alert('Error deleting plan');
    }
  };

  const generateVouchers = async () => {
    if (!voucherGeneration.plan_id) {
      alert('Please select a plan');
      return;
    }

    try {
      const selectedPlan = plans.find(p => p.id.toString() === voucherGeneration.plan_id);
      if (!selectedPlan) {
        alert('Selected plan not found');
        return;
      }

      const response = await fetch('/api/admin/vouchers/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          plan_id: parseInt(voucherGeneration.plan_id),
          count: voucherGeneration.count,
          expires_days: voucherGeneration.expires_days,
          discount_type: voucherGeneration.discount_type,
          discount_value: voucherGeneration.discount_value
        })
      });

      if (response.ok) {
        const data = await response.json();
        setGeneratedVouchers(data.vouchers);
        alert(`Successfully generated ${data.vouchers.length} voucher(s)!`);
      } else {
        const errorData = await response.json();
        alert(errorData.error || 'Failed to generate vouchers');
      }
    } catch (error) {
      console.error('Voucher generation error:', error);
      alert('Error generating vouchers');
    }
  };

  // Vouchers List Component
  const VouchersList = () => {
    const [refreshingVouchers, setRefreshingVouchers] = useState(false);

    const refreshVouchers = async () => {
      setRefreshingVouchers(true);
      try {
        const response = await fetch('/api/admin/vouchers');
        if (response.ok) {
          const data = await response.json();
          setActiveVouchers(data.vouchers || []);
        }
      } catch (error) {
        console.error('Failed to refresh vouchers:', error);
      } finally {
        setRefreshingVouchers(false);
      }
    };

    const toggleVoucherStatus = async (voucherId: number, currentStatus: boolean) => {
      try {
        const response = await fetch(`/api/admin/vouchers/${voucherId}/toggle`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ is_active: !currentStatus })
        });

        if (response.ok) {
          await refreshVouchers();
          alert('Voucher status updated successfully!');
        } else {
          alert('Failed to update voucher status');
        }
      } catch (error) {
        console.error('Error updating voucher:', error);
        alert('Error updating voucher status');
      }
    };

    return (
      <div className="space-y-4">
        <div className="flex justify-between items-center">
          <h4 className="font-medium">Active Vouchers ({activeVouchers.length})</h4>
          <Button
            onClick={refreshVouchers}
            disabled={refreshingVouchers}
            variant="outline"
            size="sm"
          >
            {refreshingVouchers ? (
              <RefreshCw className="h-4 w-4 animate-spin mr-2" />
            ) : (
              <RefreshCw className="h-4 w-4 mr-2" />
            )}
            Refresh
          </Button>
        </div>

        {activeVouchers.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Gift className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No vouchers available</p>
            <p className="text-sm">Generate new vouchers below</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {activeVouchers.map((voucher) => (
              <div
                key={voucher.id}
                className={`border rounded-lg p-4 ${
                  voucher.is_active 
                    ? 'bg-green-50 border-green-200' 
                    : 'bg-gray-50 border-gray-200 opacity-75'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-mono text-lg font-bold text-purple-700">
                    {voucher.code}
                  </span>
                  <div className="flex gap-1">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        navigator.clipboard.writeText(voucher.code);
                        alert('Voucher code copied!');
                      }}
                    >
                      <Copy className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant={voucher.is_active ? "destructive" : "default"}
                      onClick={() => toggleVoucherStatus(voucher.id, voucher.is_active)}
                    >
                      {voucher.is_active ? 'Deactivate' : 'Activate'}
                    </Button>
                  </div>
                </div>
                <div className="text-xs text-gray-600 space-y-1">
                  <p><strong>Type:</strong> {voucher.type}</p>
                  <p><strong>Plan:</strong> {voucher.plan_type || 'Any'}</p>
                  <p><strong>Discount:</strong> {voucher.discount_percentage || voucher.discount_amount || '100'}%</p>
                  <p><strong>Used:</strong> {voucher.used_count}/{voucher.usage_limit || '∞'}</p>
                  {voucher.expires_at && (
                    <p><strong>Expires:</strong> {new Date(voucher.expires_at).toLocaleDateString('id-ID')}</p>
                  )}
                  <p><strong>Status:</strong> 
                    <span className={`ml-1 ${voucher.is_active ? 'text-green-600' : 'text-red-600'}`}>
                      {voucher.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchEmail.toLowerCase()) ||
    user.full_name.toLowerCase().includes(searchEmail.toLowerCase())
  );

  if (!isAdmin()) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-500/10 via-gray-500/10 to-zinc-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <RefreshCw className="h-5 w-5 animate-spin" />
              Loading Admin Dashboard...
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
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
        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 lg:w-16 lg:h-16 bg-gradient-to-r from-slate-600 to-gray-600 rounded-2xl flex items-center justify-center">
              <Shield className="h-6 w-6 lg:h-8 lg:w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-700">Admin Dashboard</h1>
              <p className="text-muted-foreground text-sm lg:text-base">Manage EduTools Pro System</p>
            </div>
          </div>
          
          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-2">
            <Button onClick={() => navigate('/admin/setup')} variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Admin Setup
            </Button>
            <Button onClick={() => navigate('/dashboard')} variant="outline">
              Back to Dashboard
            </Button>
          </div>
          
          {/* Mobile Menu Button */}
          <div className="lg:hidden flex justify-end">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              <span className="ml-2">Menu</span>
            </Button>
          </div>
          
          {/* Mobile Menu */}
          {mobileMenuOpen && (
            <div className="lg:hidden mt-4 p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex flex-col space-y-2">
                <Button 
                  onClick={() => {
                    navigate('/admin/setup');
                    setMobileMenuOpen(false);
                  }} 
                  variant="outline"
                  className="justify-start"
                >
                  <Settings className="h-4 w-4 mr-2" />
                  Admin Setup
                </Button>
                <Button 
                  onClick={() => {
                    navigate('/dashboard');
                    setMobileMenuOpen(false);
                  }} 
                  variant="outline"
                  className="justify-start"
                >
                  Back to Dashboard
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Tabs */}
        <div className="mb-6">
          {/* Desktop Tabs */}
          <div className="hidden lg:flex gap-2 border-b">
            {[
              { id: 'overview', label: 'Overview', icon: TrendingUp },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
              { id: 'plans', label: 'Subscription Plans', icon: Settings },
              { id: 'vouchers', label: 'Generate Vouchers', icon: Gift },
              { id: 'activity', label: 'Activity', icon: Activity },
              { id: 'system', label: 'System', icon: Database }
            ].map(tab => (
              <Button
                key={tab.id}
                variant={activeTab === tab.id ? 'default' : 'ghost'}
                onClick={() => setActiveTab(tab.id)}
                className="flex items-center gap-2"
              >
                <tab.icon className="h-4 w-4" />
                {tab.label}
              </Button>
            ))}
          </div>
          
          {/* Mobile Tabs - Scrollable */}
          <div className="lg:hidden">
            <div className="flex gap-2 overflow-x-auto pb-2 border-b scrollbar-hide">
              {[
                { id: 'overview', label: 'Overview', icon: TrendingUp },
                { id: 'users', label: 'Users', icon: Users },
                { id: 'subscriptions', label: 'Subscriptions', icon: CreditCard },
                { id: 'plans', label: 'Plans', icon: Settings },
                { id: 'vouchers', label: 'Vouchers', icon: Gift },
                { id: 'activity', label: 'Activity', icon: Activity },
                { id: 'system', label: 'System', icon: Database }
              ].map(tab => (
                <Button
                  key={tab.id}
                  variant={activeTab === tab.id ? 'default' : 'ghost'}
                  onClick={() => setActiveTab(tab.id)}
                  className="flex items-center gap-2 whitespace-nowrap flex-shrink-0"
                  size="sm"
                >
                  <tab.icon className="h-4 w-4" />
                  {tab.label}
                </Button>
              ))}
            </div>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-blue-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-blue-700">Total Users</CardTitle>
                  <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-700">{stats?.total_users || 0}</div>
                  <p className="text-xs text-blue-600">Registered accounts</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-green-700">Active Subscriptions</CardTitle>
                  <CreditCard className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700">{stats?.active_subscriptions || 0}</div>
                  <p className="text-xs text-green-600">Premium subscribers</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-purple-700">Total Quizzes</CardTitle>
                  <Database className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-700">{stats?.total_quizzes || 0}</div>
                  <p className="text-xs text-purple-600">Created quizzes</p>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium text-orange-700">Assessments</CardTitle>
                  <Activity className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700">{stats?.total_assessments || 0}</div>
                  <p className="text-xs text-orange-600">Total assessments</p>
                </CardContent>
              </Card>
            </div>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
                <CardDescription>Common administrative tasks</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Button onClick={exportUserData} className="flex items-center gap-2">
                    <Download className="h-4 w-4" />
                    Export User Data
                  </Button>
                  <Button onClick={fetchAdminData} variant="outline" className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4" />
                    Refresh Data
                  </Button>
                  <Button onClick={() => setActiveTab('users')} variant="outline" className="flex items-center gap-2">
                    <Users className="h-4 w-4" />
                    Manage Users
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-6">
            {/* User Management Tools */}
            <Card>
              <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Search and manage user accounts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4 mb-4">
                  <Input
                    placeholder="Search users by email or name..."
                    value={searchEmail}
                    onChange={(e) => setSearchEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={fetchAdminData} variant="outline">
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Users Table */}
            <Card>
              <CardHeader>
                <CardTitle>Users ({filteredUsers.length})</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {filteredUsers.map((user) => (
                    <div key={user.id} className="border rounded-lg p-4 bg-white">
                      <div className="flex justify-between items-start">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="font-semibold">{user.full_name}</h3>
                            {user.role === 'admin' && (
                              <span className="px-2 py-1 bg-red-100 text-red-700 rounded-full text-xs font-medium">
                                Admin
                              </span>
                            )}
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                              user.subscription_status === 'active' 
                                ? 'bg-green-100 text-green-700'
                                : 'bg-gray-100 text-gray-700'
                            }`}>
                              {user.subscription_status}
                            </span>
                          </div>
                          <p className="text-sm text-gray-600 mb-1">{user.email}</p>
                          <p className="text-xs text-gray-500">
                            Created: {new Date(user.created_at).toLocaleDateString()}
                            {user.subscription_type && ` • ${user.subscription_type} plan`}
                            {user.subscription_end_date && (
                              <span className="block">
                                Berakhir: {new Date(user.subscription_end_date).toLocaleDateString('id-ID')}
                                {new Date(user.subscription_end_date) < new Date() && (
                                  <span className="text-red-500 font-medium"> (Kadaluarsa)</span>
                                )}
                              </span>
                            )}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          {user.subscription_status !== 'active' && (
                            <Button
                              size="sm"
                              onClick={() => updateUserSubscriptionWithPlan(user.user_id, 'active')}
                              className="bg-green-600 hover:bg-green-700"
                            >
                              Activate
                            </Button>
                          )}
                          {user.subscription_status === 'active' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => updateUserSubscriptionWithPlan(user.user_id, 'inactive')}
                            >
                              Deactivate
                            </Button>
                          )}
                          {user.role !== 'admin' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => makeUserAdmin(user.user_id)}
                              className="text-orange-600 border-orange-200 hover:bg-orange-50"
                            >
                              Make Admin
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Subscriptions Tab */}
        {activeTab === 'subscriptions' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Subscription Management</CardTitle>
                <CardDescription>Manually update user subscriptions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <Input
                      placeholder="User ID"
                      value={updateUserId}
                      onChange={(e) => setUpdateUserId(e.target.value)}
                    />
                    <select
                      value={newSubscriptionStatus}
                      onChange={(e) => setNewSubscriptionStatus(e.target.value)}
                      className="px-3 py-2 border rounded-md"
                    >
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                      <option value="expired">Expired</option>
                    </select>
                    <select
                      className="px-3 py-2 border rounded-md min-w-[200px]"
                      value={selectedPlanForUpdate || ''}
                      onChange={(e) => setSelectedPlanForUpdate(e.target.value)}
                    >
                      <option value="">Pilih Paket</option>
                      {plans.map((plan) => (
                        <option key={plan.id} value={plan.id}>
                          {plan.name} - {new Intl.NumberFormat('id-ID', { 
                            style: 'currency', 
                            currency: plan.currency 
                          }).format(plan.price)} ({plan.duration_months} bulan)
                        </option>
                      ))}
                    </select>
                    <Button
                      onClick={() => {
                        if (updateUserId && selectedPlanForUpdate) {
                          const selectedPlan = plans.find(p => p.id.toString() === selectedPlanForUpdate);
                          updateUserSubscriptionWithPlan(updateUserId, newSubscriptionStatus, selectedPlan);
                          setUpdateUserId('');
                          setSelectedPlanForUpdate('');
                        }
                      }}
                      disabled={!updateUserId || !selectedPlanForUpdate}
                    >
                      Update Subscription
                    </Button>
                  </div>
                  <div className="text-sm text-gray-600">
                    Enter the user ID to update their subscription status manually
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Subscription Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
                <CardHeader>
                  <CardTitle className="text-green-700">Active Subscriptions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700">
                    {users.filter(u => u.subscription_status === 'active').length}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-yellow-50 to-orange-50 border-yellow-200">
                <CardHeader>
                  <CardTitle className="text-yellow-700">Inactive Subscriptions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-700">
                    {users.filter(u => u.subscription_status === 'inactive').length}
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-red-50 to-pink-50 border-red-200">
                <CardHeader>
                  <CardTitle className="text-red-700">Expired Subscriptions</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-700">
                    {users.filter(u => u.subscription_status === 'expired').length}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {/* Vouchers Tab */}
        {activeTab === 'vouchers' && (
          <div className="space-y-6">
            {/* Existing Vouchers List */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  Active Vouchers
                </CardTitle>
                <CardDescription>View and manage existing voucher codes</CardDescription>
              </CardHeader>
              <CardContent>
                <VouchersList />
              </CardContent>
            </Card>

            {/* Voucher Generator */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gift className="h-5 w-5" />
                  Generate New Vouchers
                </CardTitle>
                <CardDescription>Create voucher codes for subscription plans</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Select Plan
                      </label>
                      <select
                        value={voucherGeneration.plan_id}
                        onChange={(e) => setVoucherGeneration(prev => ({ ...prev, plan_id: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="">Choose Plan</option>
                        {plans.map((plan) => (
                          <option key={plan.id} value={plan.id}>
                            {plan.name} - {new Intl.NumberFormat('id-ID', { 
                              style: 'currency', 
                              currency: plan.currency 
                            }).format(plan.price)} ({plan.duration_months} months)
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Number of Vouchers
                      </label>
                      <Input
                        type="number"
                        min="1"
                        max="100"
                        value={voucherGeneration.count}
                        onChange={(e) => setVoucherGeneration(prev => ({ ...prev, count: parseInt(e.target.value) || 1 }))}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Expires in Days
                      </label>
                      <Input
                        type="number"
                        min="1"
                        value={voucherGeneration.expires_days}
                        onChange={(e) => setVoucherGeneration(prev => ({ ...prev, expires_days: parseInt(e.target.value) || 30 }))}
                      />
                    </div>

                    <div>
                      <label className="text-sm font-medium text-gray-700 mb-2 block">
                        Discount Type
                      </label>
                      <select
                        value={voucherGeneration.discount_type}
                        onChange={(e) => setVoucherGeneration(prev => ({ ...prev, discount_type: e.target.value as 'percentage' | 'free' }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="free">Free Access (100%)</option>
                        <option value="percentage">Percentage Discount</option>
                      </select>
                    </div>

                    {voucherGeneration.discount_type === 'percentage' && (
                      <div>
                        <label className="text-sm font-medium text-gray-700 mb-2 block">
                          Discount Percentage
                        </label>
                        <Input
                          type="number"
                          min="1"
                          max="100"
                          value={voucherGeneration.discount_value}
                          onChange={(e) => setVoucherGeneration(prev => ({ ...prev, discount_value: parseInt(e.target.value) || 100 }))}
                        />
                      </div>
                    )}

                    <Button
                      onClick={generateVouchers}
                      disabled={!voucherGeneration.plan_id}
                      className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                    >
                      <Gift className="h-4 w-4 mr-2" />
                      Generate Vouchers
                    </Button>
                  </div>

                  <div className="bg-gray-50 rounded-lg p-4">
                    <h4 className="font-medium mb-3">Preview</h4>
                    <div className="space-y-2 text-sm">
                      <p><strong>Plan:</strong> {
                        voucherGeneration.plan_id ? 
                        plans.find(p => p.id.toString() === voucherGeneration.plan_id)?.name || 'Unknown' : 
                        'Not selected'
                      }</p>
                      <p><strong>Count:</strong> {voucherGeneration.count} voucher(s)</p>
                      <p><strong>Expires:</strong> {voucherGeneration.expires_days} days from now</p>
                      <p><strong>Discount:</strong> {
                        voucherGeneration.discount_type === 'free' ? 
                        'Free Access (100%)' : 
                        `${voucherGeneration.discount_value}% off`
                      }</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Generated Vouchers */}
            {generatedVouchers.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>Generated Vouchers</CardTitle>
                  <CardDescription>Copy these voucher codes to distribute</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {generatedVouchers.map((voucher, index) => (
                      <div key={index} className="bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-mono text-lg font-bold text-purple-700">
                            {voucher.code}
                          </span>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              navigator.clipboard.writeText(voucher.code);
                              alert('Voucher code copied!');
                            }}
                          >
                            <Copy className="h-4 w-4" />
                          </Button>
                        </div>
                        <div className="text-xs text-gray-600">
                          <p>Plan: {voucher.plan_name}</p>
                          <p>Expires: {new Date(voucher.expires_at).toLocaleDateString('id-ID')}</p>
                          <p>Discount: {voucher.discount_percentage || voucher.discount_amount || '100'}%</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>System activity and user actions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {stats?.recent_activity && stats.recent_activity.length > 0 ? (
                  stats.recent_activity.map((activity, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <Activity className="h-4 w-4 text-gray-600" />
                      <div className="flex-1">
                        <p className="text-sm">{activity.activity_description}</p>
                        <p className="text-xs text-gray-500">{activity.activity_type} • {new Date(activity.created_at).toLocaleString()}</p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500 text-center py-8">No recent activity</p>
                )}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Plans Tab */}
        {activeTab === 'plans' && (
          <div className="space-y-6">
            {/* Plans Header */}
            <Card>
              <CardHeader>
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle>Subscription Plans Management</CardTitle>
                    <CardDescription>Manage pricing and features for subscription plans</CardDescription>
                  </div>
                  <Button 
                    onClick={() => {
                      setShowPlanForm(true);
                    }}
                    className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add New Plan
                  </Button>
                </div>
              </CardHeader>
            </Card>

            {/* Plan Form */}
            {showPlanForm && (
              <Card className="border-2 border-blue-200 bg-blue-50">
                <CardHeader>
                  <CardTitle>{editingPlan ? 'Edit Plan' : 'Create New Plan'}</CardTitle>
                </CardHeader>
                <CardContent>
                  <PlanForm 
                    plan={editingPlan}
                    onSave={handleSavePlan}
                    onCancel={() => {
                      setShowPlanForm(false);
                      setEditingPlan(null);
                    }}
                  />
                </CardContent>
              </Card>
            )}

            {/* Plans List */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {plans.map((plan) => (
                <Card key={plan.id} className={`relative ${plan.is_featured ? 'border-2 border-yellow-400 bg-yellow-50' : ''}`}>
                  {plan.is_featured && (
                    <div className="absolute -top-2 left-1/2 transform -translate-x-1/2">
                      <span className="bg-yellow-500 text-white text-xs px-3 py-1 rounded-full">
                        Featured
                      </span>
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg">{plan.name}</CardTitle>
                        <CardDescription className="mt-1">{plan.description}</CardDescription>
                      </div>
                      <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                        plan.is_active 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {plan.is_active ? 'Active' : 'Inactive'}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-blue-600">
                          {new Intl.NumberFormat('id-ID', { 
                            style: 'currency', 
                            currency: plan.currency 
                          }).format(plan.price)}
                        </div>
                        <div className="text-sm text-gray-600">
                          {plan.duration_months} month{plan.duration_months > 1 ? 's' : ''}
                        </div>
                      </div>
                      
                      {plan.features && (
                        <div className="text-sm">
                          <h4 className="font-medium mb-2">Features:</h4>
                          <ul className="space-y-1">
                            {JSON.parse(plan.features).slice(0, 3).map((feature: string, idx: number) => (
                              <li key={idx} className="flex items-center gap-2">
                                <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                                {feature}
                              </li>
                            ))}
                            {JSON.parse(plan.features).length > 3 && (
                              <li className="text-gray-500 text-xs">
                                +{JSON.parse(plan.features).length - 3} more features
                              </li>
                            )}
                          </ul>
                        </div>
                      )}

                      
                      
                      <div className="flex gap-2 pt-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingPlan(plan);
                            setShowPlanForm(true);
                          }}
                          className="text-blue-600 hover:text-blue-700 flex-1"
                        >
                          <Edit className="h-4 w-4 mr-1" />
                          Edit
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeletePlan(plan.id)}
                          className="text-red-600 hover:text-red-700 flex-1"
                        >
                          <Trash2 className="h-4 w-4 mr-1" />
                          Delete
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {plans.length === 0 && (
              <Card className="text-center py-12">
                <CardContent>
                  <CreditCard className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                  <CardTitle className="mb-2">No subscription plans</CardTitle>
                  <CardDescription className="mb-6">
                    Create your first subscription plan to start offering paid access
                  </CardDescription>
                  <Button
                    onClick={() => {
                      setShowPlanForm(true);
                    }}
                    className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Create First Plan
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* System Tab */}
        {activeTab === 'system' && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>System Information</CardTitle>
                <CardDescription>Database and system status</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium">Database Tables</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <div>• Users: {users.length} records</div>
                      <div>• Quizzes: {stats?.total_quizzes || 0} records</div>
                      <div>• Assessments: {stats?.total_assessments || 0} records</div>
                      <div>• Activity Logs: Available</div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <h4 className="font-medium">System Health</h4>
                    <div className="flex items-center gap-2 text-sm text-green-600">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      All systems operational
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Admin Tools</CardTitle>
                <CardDescription>Advanced system management</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Button onClick={exportUserData} variant="outline" className="justify-start">
                    <Download className="h-4 w-4 mr-2" />
                    Export All User Data
                  </Button>
                  <Button onClick={fetchAdminData} variant="outline" className="justify-start">
                    <RefreshCw className="h-4 w-4 mr-2" />
                    Refresh System Data
                  </Button>
                  <Button onClick={() => navigate('/admin/setup')} variant="outline" className="justify-start">
                    <Settings className="h-4 w-4 mr-2" />
                    Admin Setup & Status
                  </Button>
                  <Button variant="outline" className="justify-start" disabled>
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    System Maintenance
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
