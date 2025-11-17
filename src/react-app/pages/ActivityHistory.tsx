import { useState, useEffect } from 'react';
import { Activity, Calendar, Clock, Filter, Loader2, User, ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';
import { useNavigate } from 'react-router';

interface ActivityLog {
  id: number;
  activity_type: string;
  activity_description: string;
  ip_address?: string;
  user_agent?: string;
  created_at: string;
}

export default function ActivityHistory() {
  const { user, profile, hasSubscription } = useAuth();
  const navigate = useNavigate();
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    fetchActivities();
  }, [user]);

  const fetchActivities = async () => {
    try {
      const response = await fetch('/api/activity/history');
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities || []);
      }
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'login':
        return '🔑';
      case 'logout':
        return '🚪';
      case 'quiz_create':
        return '🧠';
      case 'quiz_play':
        return '🎮';
      case 'assessment_create':
        return '📝';
      case 'assessment_evaluate':
        return '⭐';
      case 'randomizer_use':
        return '🎲';
      case 'analysis_upload':
        return '📊';
      case 'subscription_activated':
        return '💳';
      case 'voucher_applied':
        return '🎁';
      case 'profile_update':
        return '👤';
      default:
        return '📋';
    }
  };

  const getActivityTypeLabel = (type: string) => {
    const typeLabels: { [key: string]: string } = {
      login: 'Login',
      logout: 'Logout',
      quiz_create: 'Buat Quiz',
      quiz_play: 'Main Quiz',
      assessment_create: 'Buat Assessment',
      assessment_evaluate: 'Evaluasi Assessment',
      randomizer_use: 'Gunakan Randomizer',
      analysis_upload: 'Upload Analisis',
      subscription_activated: 'Aktivasi Langganan',
      voucher_applied: 'Gunakan Voucher',
      profile_update: 'Update Profil'
    };
    return typeLabels[type] || type;
  };

  const filteredActivities = activities.filter(activity => {
    const matchesText = activity.activity_description.toLowerCase().includes(filter.toLowerCase()) ||
                       getActivityTypeLabel(activity.activity_type).toLowerCase().includes(filter.toLowerCase());
    const matchesType = typeFilter === 'all' || activity.activity_type === typeFilter;
    return matchesText && matchesType;
  });

  const activityTypes = [...new Set(activities.map(a => a.activity_type))];

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10 flex items-center justify-center">
        <Card className="w-96">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Loader2 className="h-5 w-5 animate-spin" />
              Loading History Aktivitas...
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
    <div className="min-h-screen bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-pink-500/10">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl flex items-center justify-center">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-blue-700">History Aktivitas</h1>
              <p className="text-muted-foreground">Riwayat aktivitas penggunaan EduTools Pro</p>
            </div>
          </div>
          <Button
            variant="outline"
            onClick={() => navigate('/dashboard')}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Dashboard
          </Button>
        </div>

        {/* User Info Card */}
        <Card className="mb-6 border-2 border-blue-200 bg-gradient-to-r from-blue-50 to-purple-50">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-white" />
                </div>
                <div>
                  <CardTitle className="text-blue-700">{user.google_user_data.name || user.email}</CardTitle>
                  <CardDescription className="flex items-center gap-4">
                    <span>{user.email}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      hasSubscription() 
                        ? 'bg-green-100 text-green-700' 
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {hasSubscription() ? `Premium (${profile?.subscription_type})` : 'Free Account'}
                    </span>
                  </CardDescription>
                </div>
              </div>
              
              {hasSubscription() && profile?.subscription_end_date && (
                <div className="text-right">
                  <div className="text-sm text-gray-600">Berakhir pada:</div>
                  <div className="font-semibold text-green-700">
                    {new Date(profile.subscription_end_date).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'long',
                      year: 'numeric'
                    })}
                  </div>
                </div>
              )}
            </div>
          </CardHeader>
        </Card>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Filter className="h-5 w-5" />
              Filter Aktivitas
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <Input
                  placeholder="Cari aktivitas..."
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="w-full"
                />
              </div>
              <div className="min-w-[200px]">
                <select
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="all">Semua Tipe</option>
                  {activityTypes.map(type => (
                    <option key={type} value={type}>
                      {getActivityTypeLabel(type)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="mt-3 text-sm text-gray-600">
              Menampilkan {filteredActivities.length} dari {activities.length} aktivitas
            </div>
          </CardContent>
        </Card>

        {/* Activities List */}
        <Card>
          <CardHeader>
            <CardTitle>Riwayat Aktivitas ({filteredActivities.length})</CardTitle>
            <CardDescription>
              Daftar lengkap aktivitas penggunaan aplikasi EduTools Pro
            </CardDescription>
          </CardHeader>
          <CardContent>
            {filteredActivities.length === 0 ? (
              <div className="text-center py-12">
                <Activity className="mx-auto h-16 w-16 text-muted-foreground/50 mb-4" />
                <CardTitle className="mb-2">Tidak Ada Aktivitas</CardTitle>
                <CardDescription>
                  {filter || typeFilter !== 'all' 
                    ? 'Tidak ada aktivitas yang sesuai dengan filter'
                    : 'Belum ada aktivitas yang tercatat'}
                </CardDescription>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg border hover:bg-gray-100 transition-colors"
                  >
                    <div className="text-2xl">{getActivityIcon(activity.activity_type)}</div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h3 className="font-medium text-gray-900">
                          {getActivityTypeLabel(activity.activity_type)}
                        </h3>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(activity.created_at).toLocaleString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </span>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-2">
                        {activity.activity_description}
                      </p>
                      
                      {activity.ip_address && (
                        <div className="flex items-center gap-3 text-xs text-gray-500">
                          <span>IP: {activity.ip_address}</span>
                          {activity.user_agent && (
                            <span className="truncate max-w-xs">
                              {activity.user_agent.includes('Chrome') ? '🌐 Chrome' :
                               activity.user_agent.includes('Firefox') ? '🦊 Firefox' :
                               activity.user_agent.includes('Safari') ? '🧭 Safari' : '💻 Browser'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Statistics Card */}
        <Card className="mt-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Statistik Penggunaan
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {activityTypes.map(type => {
                const count = activities.filter(a => a.activity_type === type).length;
                return (
                  <div key={type} className="text-center p-3 bg-gray-50 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{count}</div>
                    <div className="text-sm text-gray-600">{getActivityTypeLabel(type)}</div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
