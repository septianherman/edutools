import { useState, useEffect } from 'react';
import { Link2, Plus, BarChart3, Copy, ExternalLink, Trash2, Eye, Calendar, Globe, TrendingUp, Clock, Home } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { useNavigate } from 'react-router';
import { useAuth } from '@/react-app/contexts/MochaAuthContext';

interface ShortLink {
  id: number;
  original_url: string;
  short_code: string;
  short_url: string;
  title: string;
  description: string;
  click_count: number;
  clicks_today: number;
  clicks_this_week: number;
  domain: string;
  is_active: boolean;
  expires_at: string | null;
  created_at: string;
}

export default function ShortLinks() {
  const navigate = useNavigate();
  const { user, hasSubscription } = useAuth();
  const [links, setLinks] = useState<ShortLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [newLink, setNewLink] = useState({
    original_url: '',
    title: '',
    description: '',
    custom_code: '',
    expires_at: ''
  });
  const [creating, setCreating] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/');
      return;
    }
    if (!hasSubscription()) {
      navigate('/subscription');
      return;
    }
    fetchLinks();
  }, [user, hasSubscription, navigate]);

  const fetchLinks = async () => {
    try {
      const response = await fetch('/api/short-links');
      if (response.ok) {
        const data = await response.json();
        setLinks(data.links);
      }
    } catch (error) {
      console.error('Error fetching short links:', error);
    } finally {
      setLoading(false);
    }
  };

  const createShortLink = async () => {
    if (!newLink.original_url) return;
    
    setCreating(true);
    try {
      const response = await fetch('/api/short-links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newLink)
      });

      if (response.ok) {
        const data = await response.json();
        await fetchLinks();
        setShowCreateForm(false);
        setNewLink({ original_url: '', title: '', description: '', custom_code: '', expires_at: '' });
        
        // Copy to clipboard
        navigator.clipboard.writeText(data.short_url);
        alert('Short link created and copied to clipboard!');
      } else {
        const error = await response.json();
        alert(error.error || 'Failed to create short link');
      }
    } catch (error) {
      console.error('Error creating short link:', error);
      alert('Failed to create short link');
    } finally {
      setCreating(false);
    }
  };

  const copyToClipboard = (url: string) => {
    navigator.clipboard.writeText(url);
    alert('Copied to clipboard!');
  };

  const deleteLink = async (id: number) => {
    if (!confirm('Are you sure you want to delete this short link?')) return;
    
    try {
      const response = await fetch(`/api/short-links/${id}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        await fetchLinks();
      } else {
        alert('Failed to delete short link');
      }
    } catch (error) {
      console.error('Error deleting short link:', error);
      alert('Failed to delete short link');
    }
  };

  const filteredLinks = links.filter(link => 
    link.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    link.original_url.toLowerCase().includes(searchTerm.toLowerCase()) ||
    link.short_code.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalClicks = links.reduce((sum, link) => sum + link.click_count, 0);
  const totalClicksToday = links.reduce((sum, link) => sum + link.clicks_today, 0);
  const totalClicksThisWeek = links.reduce((sum, link) => sum + link.clicks_this_week, 0);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background to-primary/5">
        <div className="container mx-auto px-4 py-8">
          <div className="flex items-center justify-center h-64">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
              <p>Loading short links...</p>
            </div>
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
              <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <Link2 className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold">Short Links</h1>
                <p className="text-muted-foreground">Create and manage your short links</p>
              </div>
            </div>
            <Button 
              onClick={() => setShowCreateForm(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-600"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Short Link
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Links</CardTitle>
              <Link2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{links.length}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Clicks</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClicks}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks Today</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClicksToday}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Clicks This Week</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalClicksThisWeek}</div>
            </CardContent>
          </Card>
        </div>

        {/* Create Form */}
        {showCreateForm && (
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Create New Short Link</CardTitle>
              <CardDescription>
                Create a shortened URL that's easy to share and track
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Original URL *</label>
                <Input
                  type="url"
                  placeholder="https://example.com/very-long-url"
                  value={newLink.original_url}
                  onChange={(e) => setNewLink({ ...newLink, original_url: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Title (Optional)</label>
                <Input
                  placeholder="My Important Link"
                  value={newLink.title}
                  onChange={(e) => setNewLink({ ...newLink, title: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Description (Optional)</label>
                <Input
                  placeholder="A brief description of what this link is for"
                  value={newLink.description}
                  onChange={(e) => setNewLink({ ...newLink, description: e.target.value })}
                />
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Custom Code (Optional)</label>
                <Input
                  placeholder="my-custom-code"
                  value={newLink.custom_code}
                  onChange={(e) => setNewLink({ ...newLink, custom_code: e.target.value })}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Leave empty for auto-generated code
                </p>
              </div>
              
              <div>
                <label className="text-sm font-medium mb-2 block">Expiry Date (Optional)</label>
                <Input
                  type="datetime-local"
                  value={newLink.expires_at}
                  onChange={(e) => setNewLink({ ...newLink, expires_at: e.target.value })}
                />
              </div>
              
              <div className="flex gap-2 pt-4">
                <Button 
                  onClick={createShortLink}
                  disabled={creating || !newLink.original_url}
                  className="bg-gradient-to-r from-blue-500 to-purple-600"
                >
                  {creating ? 'Creating...' : 'Create Short Link'}
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Search */}
        <div className="mb-6">
          <Input
            placeholder="Search links..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-md"
          />
        </div>

        {/* Links List */}
        {filteredLinks.length === 0 ? (
          <Card>
            <CardContent className="text-center py-12">
              <Link2 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No short links yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first short link to get started
              </p>
              <Button 
                onClick={() => setShowCreateForm(true)}
                className="bg-gradient-to-r from-blue-500 to-purple-600"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Short Link
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {filteredLinks.map((link) => (
              <Card key={link.id} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg truncate">
                          {link.title || 'Untitled Link'}
                        </h3>
                        {!link.is_active && (
                          <span className="px-2 py-1 bg-red-100 text-red-800 text-xs rounded-full">
                            Disabled
                          </span>
                        )}
                        {link.expires_at && new Date(link.expires_at) < new Date() && (
                          <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">
                            Expired
                          </span>
                        )}
                      </div>
                      
                      <div className="space-y-2 mb-4">
                        <div className="flex items-center gap-2 text-sm">
                          <Link2 className="h-4 w-4 text-blue-600" />
                          <span className="font-mono text-blue-600">{link.short_url}</span>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => copyToClipboard(link.short_url)}
                            className="h-6 w-6 p-0"
                          >
                            <Copy className="h-3 w-3" />
                          </Button>
                        </div>
                        
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <ExternalLink className="h-4 w-4" />
                          <span className="truncate">{link.original_url}</span>
                        </div>
                        
                        {link.description && (
                          <p className="text-sm text-muted-foreground">{link.description}</p>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <BarChart3 className="h-4 w-4" />
                          <span>{link.click_count} total clicks</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <TrendingUp className="h-4 w-4" />
                          <span>{link.clicks_today} today</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Globe className="h-4 w-4" />
                          <span>{link.domain}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          <span>{new Date(link.created_at).toLocaleDateString()}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => navigate(`/short-links/${link.id}`)}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(link.short_url, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => deleteLink(link.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
