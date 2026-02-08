import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import * as ownerApi from '@/api/owner.api';
import { ArrowLeft, Loader2, Building2, User, Eye, EyeOff } from 'lucide-react';

export function BusinessFormPage() {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);

  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    slug: '',
    email: '',
    phone: '',
    address: '',
    // Admin user fields (only for new businesses)
    adminName: '',
    adminEmail: '',
    adminPassword: '',
  });

  useEffect(() => {
    if (isEditing && id) {
      fetchBusiness(id);
    }
  }, [id, isEditing]);

  async function fetchBusiness(businessId: string) {
    setIsLoading(true);
    try {
      const business = await ownerApi.getBusinessById(businessId);
      setFormData({
        name: business.name,
        slug: business.slug,
        email: business.email,
        phone: business.phone || '',
        address: business.address || '',
        adminName: '',
        adminEmail: '',
        adminPassword: '',
      });
    } catch {
      setError('Failed to load business details');
    } finally {
      setIsLoading(false);
    }
  }

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    // Auto-generate slug from name
    if (name === 'name' && !isEditing) {
      const slug = value
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({ ...prev, slug }));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError('');

    // Validate admin fields for new business
    if (!isEditing) {
      if (!formData.adminName || !formData.adminEmail || !formData.adminPassword) {
        setError('Admin name, email, and password are required for new businesses');
        return;
      }
      if (formData.adminPassword.length < 6) {
        setError('Admin password must be at least 6 characters');
        return;
      }
    }

    setIsSaving(true);

    try {
      if (isEditing && id) {
        await ownerApi.updateBusiness(id, {
          name: formData.name,
          slug: formData.slug,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
        });
      } else {
        await ownerApi.createBusiness({
          name: formData.name,
          slug: formData.slug,
          email: formData.email,
          phone: formData.phone,
          address: formData.address,
          adminName: formData.adminName,
          adminEmail: formData.adminEmail,
          adminPassword: formData.adminPassword,
        });
      }
      navigate('/owner/businesses');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save business');
    } finally {
      setIsSaving(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => navigate('/owner/businesses')}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
            {isEditing ? 'Edit Business' : 'Add Business'}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {isEditing
              ? 'Update business details'
              : 'Create a new business with an admin account'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-8 max-w-2xl">
        {error && (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-4">
            <p className="text-sm font-medium text-destructive">{error}</p>
          </div>
        )}

        {/* Business Details Card */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5 text-amber-500" />
              Business Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="name">Business Name *</Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Sample Clinic"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="slug">Slug *</Label>
              <Input
                id="slug"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="my-business"
                pattern="^[a-z0-9]+(?:-[a-z0-9]+)*$"
                title="Lowercase letters, numbers, and hyphens only"
                required
              />
              <p className="text-xs text-muted-foreground">
                Used for URLs: {formData.slug || 'your-business'}.appointbook.com
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Business Email *</Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="contact@business.com"
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone">Phone</Label>
              <Input
                id="phone"
                name="phone"
                type="tel"
                value={formData.phone}
                onChange={handleChange}
                placeholder="+1234567890"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                name="address"
                value={formData.address}
                onChange={handleChange}
                placeholder="123 Main Street, City"
              />
            </div>
          </CardContent>
        </Card>

        {/* Admin Account Card (only for new businesses) */}
        {!isEditing && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="h-5 w-5 text-amber-500" />
                Admin Account
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                This account will be the business administrator
              </p>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="adminName">Admin Name *</Label>
                <Input
                  id="adminName"
                  name="adminName"
                  value={formData.adminName}
                  onChange={handleChange}
                  placeholder="John Smith"
                  required={!isEditing}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminEmail">Admin Email *</Label>
                <Input
                  id="adminEmail"
                  name="adminEmail"
                  type="email"
                  value={formData.adminEmail}
                  onChange={handleChange}
                  placeholder="admin@business.com"
                  required={!isEditing}
                />
                <p className="text-xs text-muted-foreground">
                  This email will be used to log in to the business dashboard
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="adminPassword">Admin Password *</Label>
                <div className="relative">
                  <Input
                    id="adminPassword"
                    name="adminPassword"
                    type={showPassword ? 'text' : 'password'}
                    value={formData.adminPassword}
                    onChange={handleChange}
                    placeholder="Minimum 6 characters"
                    minLength={6}
                    required={!isEditing}
                    className="pr-12"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Actions */}
        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/owner/businesses')}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="bg-amber-500 hover:bg-amber-600"
            disabled={isSaving}
          >
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : isEditing ? (
              'Update Business'
            ) : (
              'Create Business'
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}
