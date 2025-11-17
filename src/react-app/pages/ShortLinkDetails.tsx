import { useState, useEffect } from 'react';
import { Link2, BarChart3, Copy, ExternalLink, Edit, Trash2, ArrowLeft, Globe, Calendar, TrendingUp, Clock, Home } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useNavigate, useParams } from 'react-router';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';

interface ShortLinkDetails {
  link: {
    id: number;
    original_url: string;
    short_code: string;
    short_url: string;
    title: string;
    description: string;
    click_count: number;
    domain: string;
    is_active: boolean;
    expires_at: string | null;
    created_at: string;
  };
  stats: {
    total_clicks: number;
    clicks_today: number;
    clicks_this_week: number;
    clicks_this_month: number;
  };
  recent_clicks: Array<{
    id: number;
    ip_address: string;
    user_agent: string;
    referer: string | null;
    clicked_at: string;
  }>;
  daily_clicks: Array<{
    click_date: string;
    clicks: number;
  }>;
}

export default function ShortLinkDetails() {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const { user, hasSubscription } = useAuth();
  const [details, setDetails] = useState<ShortLinkDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    is_active: true,
    expires_at: ''
  });

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    if (!hasSubscription()) {
      navigate('/subscription');
      return;
    }
    if (!id) {
      navigate('/short-links');
      return;
    }
    fetchDetails();
  }, [user, hasSubscription, navigate, id]);

  const fetchDetails = async () => {
    try {
      const response = await fetch(`/api/short-links/${id}`);
      if (response.ok) {
        const data = await response.json();
        setDetails(data);
        setEditForm({
          title: data.link.title || '',
          description: data.link.description || '',
          is_active: data.link.is_active,
          expires_at: data.link.expires_at ? data.link.expires_at.slice(0, 16) : ''
        });
      } else if (response.status === 404) {
        navigate('/short-links');
      }
    } catch (error) {
      console.error('Error fetching short link details:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateLink = async () => {
    console.log("=== FRONTEND UPDATE START ===");
    console.log("Short Link ID:", id);
    console.log("Edit form data:", editForm);
    
    try {
      // Clean up the form data
      const updateData = {
        title: editForm.title.trim() || '',
        description: editForm.description.trim() || '',
        is_active: editForm.is_active,
        expires_at: editForm.expires_at || ''
      };
      
      console.log("Cleaned update data:", updateData);
      
      const response = await fetch(`/api/short-links/${id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(updateData)
      });

      console.log("Response status:", response.status);
      console.log("Response headers:", Object.fromEntries(response.headers.entries()));

      const responseData = await response.json();
      console.log("Response data:", responseData);

      if (response.ok) {
        console.log("Update successful, refreshing data...");
        await fetchDetails();
        setEditing(false);
        alert('Short link berhasil diperbarui!');
      } else {
        console.error("Update failed:", responseData);
        alert(`Gagal memperbarui short link: ${responseData.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('=== FRONTEND UPDATE ERROR ===');
      console.error('Error updating short link:', error);
      alert(`Gagal memperbarui short link: ${error instanceof Error ? error.message : 'Network error'}`);
    }
  };

  const deleteLink = async () => {
    if (!confirm('Are you sure you want to delete this short link? This action cannot be undone.')) return;
    
    try {
      const response = await fetch(`/api/short-links/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        navigate('/short-links');
      } else {
        alert('Failed to delete short link');
      }
    } catch (error) {
      console.error('Error deleting short link:', error);
      alert('Failed to delete short link');
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Copied to clipboard!');
  };

  const generateQRCode = () => {
    if (!details) return;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(details.link.short_url)}`;
    window.open(qrUrl, '_blank');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading short link details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold mb-4">Short Link Not Found</h1>
            <Button onClick={() => navigate('/short-links')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Short Links
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
      {/* Header */}
      <div className="bg-white/80 backdrop-blur-md border-b border-white/20">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/dashboard')}
                className="flex items-center gap-2"
              >
                <Home className="h-4 w-4" />
                Dashboard
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/short-links')}
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Link2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">
                  {details.link.title || 'Short Link Details'}
                </h1>
                <p className="text-muted-foreground">Analytics and management</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant="outline"
                onClick={generateQRCode}
              >
                QR Code
              </Button>
              <Button
                variant="outline"
                onClick={() => setEditing(!editing)}
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
              <Button
                variant="outline"
                onClick={deleteLink}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Link Info */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {details.link.title || 'Untitled Link'}
              {!details.link.is_active && (
                <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                  Disabled
                </span>
              )}
              {details.link.expires_at && new Date(details.link.expires_at) < new Date() && (
                <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                  Expired
                </span>
              )}
            </CardTitle>
            {details.link.description && (
              <CardDescription>{details.link.description}</CardDescription>
            )}
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
              <Link2 className="h-5 w-5 text-blue-600" />
              <span className="font-mono text-blue-600 flex-1">{details.link.short_url}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => copyToClipboard(details.link.short_url)}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(details.link.short_url, '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
            
            <div className="flex items-center gap-2 p-3 bg-gray-50 rounded-lg">
              <ExternalLink className="h-5 w-5 text-gray-600" />
              <span className="text-gray-700 flex-1 break-all">{details.link.original_url}</span>
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open(details.link.original_url, '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Domain</div>
                <div className="font-semibold">{details.link.domain}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Created</div>
                <div className="font-semibold">{new Date(details.link.created_at).toLocaleDateString()}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Short Code</div>
                <div className="font-semibold font-mono">{details.link.short_code}</div>
              </div>
              <div className="text-center">
                <div className="text-sm text-muted-foreground">Status</div>
                <div className={`font-semibold ${details.link.is_active ? 'text-green-600' : 'text-red-600'}`}>
                  {details.link.is_active ? 'Active' : 'Disabled'}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Edit Form */}
        {editing && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Edit Short Link</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Title</label>
                <Input
                  value={editForm.title}
                  onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
                  placeholder="Enter title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Description</label>
                <Input
                  value={editForm.description}
                  onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                  placeholder="Enter description"
                />
              </div>
              
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={editForm.is_active}
                  onChange={(e) => setEditForm({ ...editForm, is_active: e.target.checked })}
                  className="rounded"
                />
                <label htmlFor="is_active" className="text-sm font-medium">Active</label>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Expiry Date (Optional)</label>
                <Input
                  type="datetime-local"
                  value={editForm.expires_at}
                  onChange={(e) => setEditForm({ ...editForm, expires_at: e.target.value })}
                  placeholder="Leave empty for no expiry"
                />
                {editForm.expires_at && (
                  <button
                    type="button"
                    onClick={() => setEditForm({ ...editForm, expires_at: '' })}
                    className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                  >
                    Clear expiry date
                  </button>
                )}
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button onClick={updateLink} className="bg-gradient-to-r from-blue-500 to-purple-600">
                  Save Changes
                </Button>
                <Button variant="outline" onClick={() => setEditing(false)}>
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{details.stats.total_clicks}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks Today</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{details.stats.clicks_today}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks This Week</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{details.stats.clicks_this_week}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks This Month</CardTitle>
              <Calendar className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{details.stats.clicks_this_month}</div>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Daily Clicks Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Daily Clicks (Last 30 Days)</CardTitle>
            </CardHeader>
            <CardContent>
              {details.daily_clicks.length > 0 ? (
                <div className="space-y-2">
                  {details.daily_clicks.slice(0, 10).map((day) => (
                    <div key={day.click_date} className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {new Date(day.click_date).toLocaleDateString()}
                      </span>
                      <div className="flex items-center gap-2">
                        <div 
                          className="h-2 bg-blue-500 rounded-full"
                          style={{ 
                            width: `${Math.max(day.clicks / Math.max(...details.daily_clicks.map(d => d.clicks)) * 100, 5)}px` 
                          }}
                        ></div>
                        <span className="text-sm font-medium w-8 text-right">{day.clicks}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No click data available
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Clicks */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Clicks</CardTitle>
            </CardHeader>
            <CardContent>
              {details.recent_clicks.length > 0 ? (
                <div className="space-y-3">
                  {details.recent_clicks.slice(0, 10).map((click) => (
                    <div key={click.id} className="flex items-start justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 text-sm">
                          <Globe className="h-4 w-4 text-gray-500" />
                          <span className="truncate">{click.ip_address}</span>
                        </div>
                        {click.referer && (
                          <div className="text-xs text-muted-foreground mt-1 truncate">
                            From: {new URL(click.referer).hostname}
                          </div>
                        )}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(click.clicked_at).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  No clicks yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
