import { useState, useEffect } from 'react';
import { Button } from '@/react-app/components/ui/button';
import { Input } from '@/react-app/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/react-app/components/ui/card';
import { Plus, Trash2 } from 'lucide-react';

interface SubscriptionPlan {
  id: number;
  name: string;
  description?: string;
  plan_type: string;
  duration_months: number;
  price: number;
  currency: string;
  features?: string;
  is_active: boolean;
  is_featured: boolean;
  sort_order: number;
}

interface PlanFormProps {
  plan?: SubscriptionPlan | null;
  onSave: (planData: any) => void;
  onCancel: () => void;
}

export default function PlanForm({ plan, onSave, onCancel }: PlanFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    plan_type: 'monthly',
    duration_months: 1,
    price: 0,
    currency: 'IDR',
    is_active: true,
    is_featured: false,
    sort_order: 0
  });
  
  const [features, setFeatures] = useState<string[]>([]);

  useEffect(() => {
    if (plan) {
      setFormData({
        name: plan.name,
        description: plan.description || '',
        plan_type: plan.plan_type,
        duration_months: plan.duration_months,
        price: plan.price,
        currency: plan.currency,
        is_active: plan.is_active,
        is_featured: plan.is_featured,
        sort_order: plan.sort_order
      });
      
      if (plan.features) {
        try {
          setFeatures(JSON.parse(plan.features));
        } catch (error) {
          console.error('Error parsing features:', error);
          setFeatures([]);
        }
      }
    }
  }, [plan]);

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const [newFeature, setNewFeature] = useState('');

  const addFeature = () => {
    if (newFeature.trim()) {
      setFeatures(prev => [...prev, newFeature.trim()]);
      setNewFeature('');
    }
  };

  const removeFeature = (index: number) => {
    setFeatures(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const planData = {
      ...formData,
      features: features.length > 0 ? features : []
    };
    
    console.log('PlanForm submitting data:', planData);
    console.log('Edit mode:', !!plan);
    console.log('Plan ID:', plan?.id);
    console.log('Form data details:', {
      name: formData.name,
      plan_type: formData.plan_type,
      duration_months: formData.duration_months,
      price: formData.price,
      currency: formData.currency,
      is_active: formData.is_active,
      is_featured: formData.is_featured,
      sort_order: formData.sort_order,
      description: formData.description,
      features: features
    });
    
    onSave(planData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Basic Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Plan Name *
          </label>
          <Input
            value={formData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            placeholder="e.g., Paket Bulanan"
            required
          />
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Plan Type *
          </label>
          <select
            value={formData.plan_type}
            onChange={(e) => handleInputChange('plan_type', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="monthly">Monthly</option>
            <option value="quarterly">Quarterly</option>
            <option value="yearly">Yearly</option>
            <option value="custom">Custom</option>
          </select>
        </div>
      </div>

      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Description
        </label>
        <Input
          value={formData.description}
          onChange={(e) => handleInputChange('description', e.target.value)}
          placeholder="Brief description of the plan"
        />
      </div>

      

      {/* Pricing */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Duration (Months) *
          </label>
          <Input
            type="number"
            value={formData.duration_months}
            onChange={(e) => handleInputChange('duration_months', parseInt(e.target.value))}
            min="1"
            required
          />
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Price *
          </label>
          <Input
            type="number"
            value={formData.price}
            onChange={(e) => handleInputChange('price', parseFloat(e.target.value))}
            min="0"
            step="0.01"
            required
          />
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-700 mb-2 block">
            Currency
          </label>
          <select
            value={formData.currency}
            onChange={(e) => handleInputChange('currency', e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="IDR">IDR</option>
            <option value="USD">USD</option>
            <option value="EUR">EUR</option>
          </select>
        </div>
      </div>

      {/* Features */}
      <div>
        <label className="text-sm font-medium text-gray-700 mb-2 block">
          Features
        </label>
        <div className="space-y-3">
          <div className="flex gap-2">
            <Input
              value={newFeature}
              onChange={(e) => setNewFeature(e.target.value)}
              placeholder="Add a feature"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addFeature())}
            />
            <Button type="button" onClick={addFeature} variant="outline">
              <Plus className="h-4 w-4" />
            </Button>
          </div>
          
          {features.length > 0 && (
            <div className="space-y-2">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-2 bg-gray-50 p-2 rounded">
                  <span className="flex-1">{feature}</span>
                  <Button
                    type="button"
                    onClick={() => removeFeature(index)}
                    variant="outline"
                    size="sm"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Settings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex items-center gap-4 pt-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_active}
              onChange={(e) => handleInputChange('is_active', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm font-medium text-gray-700">Active</span>
          </label>
        </div>
        
        <div className="flex items-center gap-4 pt-6">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={formData.is_featured}
              onChange={(e) => handleInputChange('is_featured', e.target.checked)}
              className="rounded"
            />
            <span className="text-sm font-medium text-gray-700">Featured</span>
          </label>
        </div>
      </div>

      {/* Preview */}
      <Card className="bg-gray-50">
        <CardHeader>
          <CardTitle className="text-lg">Preview</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <h3 className="text-xl font-bold">{formData.name || 'Plan Name'}</h3>
            <p className="text-gray-600 mt-1">{formData.description || 'Plan description'}</p>
            <div className="text-3xl font-bold text-blue-600 mt-4">
              {new Intl.NumberFormat('id-ID', { 
                style: 'currency', 
                currency: formData.currency 
              }).format(formData.price)}
            </div>
            <div className="text-sm text-gray-600">
              {formData.duration_months} month{formData.duration_months > 1 ? 's' : ''}
            </div>
            
            {features.length > 0 && (
              <div className="mt-4 text-left">
                <h4 className="font-medium mb-2">Features:</h4>
                <ul className="space-y-1">
                  {features.map((feature, idx) => (
                    <li key={idx} className="flex items-center gap-2 text-sm">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500"></div>
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex justify-end gap-3">
        <Button type="button" onClick={onCancel} variant="outline">
          Cancel
        </Button>
        <Button 
          type="submit"
          className="bg-gradient-to-r from-green-600 to-teal-600 hover:from-green-700 hover:to-teal-700"
        >
          {plan ? 'Update Plan' : 'Create Plan'}
        </Button>
      </div>
    </form>
  );
}
