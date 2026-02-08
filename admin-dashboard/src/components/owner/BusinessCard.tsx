import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Building2, Users, Calendar, Mail, Phone, MapPin, Pencil, Power } from 'lucide-react';
import type { Business } from '@/types';

interface BusinessCardProps {
  business: Business;
  onEdit?: () => void;
  onToggleActive?: () => void;
}

export function BusinessCard({ business, onEdit, onToggleActive }: BusinessCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-500/10">
            <Building2 className="h-6 w-6 text-amber-500" />
          </div>
          <div>
            <CardTitle className="text-lg">{business.name}</CardTitle>
            <p className="text-sm text-muted-foreground">{business.slug}</p>
          </div>
        </div>
        <span
          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
            business.isActive
              ? 'bg-green-100 text-green-800'
              : 'bg-red-100 text-red-800'
          }`}
        >
          {business.isActive ? 'Active' : 'Inactive'}
        </span>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Contact Info */}
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Mail className="h-4 w-4" />
            {business.email}
          </div>
          {business.phone && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Phone className="h-4 w-4" />
              {business.phone}
            </div>
          )}
          {business.address && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" />
              {business.address}
            </div>
          )}
        </div>

        {/* Stats */}
        <div className="flex gap-6 border-t border-border pt-4">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-medium">{business._count?.users || 0}</span>{' '}
              <span className="text-muted-foreground">users</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-muted-foreground" />
            <span className="text-sm">
              <span className="font-medium">{business._count?.appointments || 0}</span>{' '}
              <span className="text-muted-foreground">appointments</span>
            </span>
          </div>
        </div>

        {/* Actions */}
        {(onEdit || onToggleActive) && (
          <div className="flex gap-2 border-t border-border pt-4">
            {onEdit && (
              <Button variant="outline" size="sm" onClick={onEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </Button>
            )}
            {onToggleActive && (
              <Button variant="outline" size="sm" onClick={onToggleActive}>
                <Power className="mr-2 h-4 w-4" />
                {business.isActive ? 'Deactivate' : 'Activate'}
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
