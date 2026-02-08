import { useState, useEffect } from 'react';
import {
  Plus,
  UserRound,
  MoreHorizontal,
  ChevronRight,
  Mail,
  Phone,
  Shield,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pagination } from '@/components/ui/pagination';
import { apiClient } from '@/api/client';
import { usersApi } from '@/api/users.api';
import type { User, PaginatedResponse } from '@/types';

type RoleFilter = '' | 'PROFESSIONAL' | 'ADMIN' | 'RECEPTIONIST';

const ROLE_OPTIONS: { value: RoleFilter; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'PROFESSIONAL', label: 'Professional' },
  { value: 'ADMIN', label: 'Admin' },
  { value: 'RECEPTIONIST', label: 'Receptionist' },
];

const ROLE_BADGE_STYLES: Record<string, string> = {
  PROFESSIONAL: 'bg-blue-100 text-blue-700',
  ADMIN: 'bg-purple-100 text-purple-700',
  RECEPTIONIST: 'bg-green-100 text-green-700',
};

const ROLE_LABELS: Record<string, string> = {
  PROFESSIONAL: 'Professional',
  ADMIN: 'Admin',
  RECEPTIONIST: 'Receptionist',
};

interface StaffFormData {
  name: string;
  email: string;
  password: string;
  role: string;
  phone: string;
}

const EMPTY_FORM: StaffFormData = {
  name: '',
  email: '',
  password: '',
  role: 'RECEPTIONIST',
  phone: '',
};

export function StaffPage() {
  const [staff, setStaff] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<User | null>(null);
  const [roleFilter, setRoleFilter] = useState<RoleFilter>('');
  const [isActiveFilter] = useState<boolean | undefined>(undefined);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formData, setFormData] = useState<StaffFormData>(EMPTY_FORM);

  useEffect(() => {
    loadStaff();
  }, [roleFilter, isActiveFilter, page]);

  async function loadStaff() {
    setIsLoading(true);
    setError(null);
    try {
      const { data: response } = await apiClient.get<PaginatedResponse<User>>(
        '/api/users',
        {
          params: {
            page,
            limit: 20,
            role: roleFilter || undefined,
            isActive: isActiveFilter,
          },
        }
      );
      setStaff(response.data);
      setTotalPages(response.pagination.totalPages);
      setTotalCount(response.pagination.total);
    } catch {
      setError('Failed to load staff. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }

  function handleRoleFilterChange(role: RoleFilter) {
    setRoleFilter(role);
    setPage(1);
  }

  function handleEdit(user: User) {
    setSelectedStaff(user);
    setFormData({
      name: user.name,
      email: user.email,
      password: '',
      role: user.role,
      phone: user.phone || '',
    });
    setIsModalOpen(true);
  }

  function handleOpenCreate() {
    setSelectedStaff(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedStaff(null);
    setFormData(EMPTY_FORM);
    setIsModalOpen(false);
  }

  async function handleSave() {
    setIsSaving(true);
    setError(null);
    try {
      if (selectedStaff) {
        await usersApi.update(selectedStaff.id, {
          name: formData.name,
          email: formData.email,
          role: formData.role,
          phone: formData.phone || undefined,
        });
      } else {
        await usersApi.create({
          name: formData.name,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          phone: formData.phone || undefined,
        });
      }
      handleCloseModal();
      loadStaff();
    } catch {
      setError(
        selectedStaff
          ? 'Failed to update staff member. Please try again.'
          : 'Failed to create staff member. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleActive(user: User) {
    try {
      if (user.isActive) {
        await usersApi.deactivate(user.id);
      } else {
        await usersApi.activate(user.id);
      }
      loadStaff();
    } catch {
      setError('Failed to update staff status. Please try again.');
    }
  }

  async function handleDelete(user: User) {
    if (!window.confirm(`Are you sure you want to delete ${user.name}? This action cannot be undone.`)) {
      return;
    }
    try {
      await usersApi.delete(user.id);
      loadStaff();
    } catch {
      setError('Failed to delete staff member. Please try again.');
    }
  }

  function getRoleBadge(role: string) {
    return (
      <span
        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${
          ROLE_BADGE_STYLES[role] || 'bg-gray-100 text-gray-700'
        }`}
      >
        {ROLE_LABELS[role] || role}
      </span>
    );
  }

  function getStatusBadge(isActive?: boolean) {
    return (
      <span className="inline-flex items-center gap-1.5 text-sm">
        <span
          className={`h-2 w-2 rounded-full ${
            isActive ? 'bg-emerald-500' : 'bg-red-500'
          }`}
        />
        {isActive ? 'Active' : 'Inactive'}
      </span>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
                Staff
              </h1>
              {totalCount > 0 && (
                <span className="inline-flex items-center rounded-full bg-primary/10 px-2.5 py-1 text-xs font-medium text-primary">
                  {totalCount}
                </span>
              )}
            </div>
            <p className="mt-1 text-muted-foreground">
              Manage your team members
            </p>
          </div>
          <Button
            onClick={handleOpenCreate}
            className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Staff
          </Button>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Content card with merged filters */}
      <div className="animate-fade-in stagger-1">
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
          {/* Filter header */}
          <div className="border-b border-border/50 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-2 overflow-x-auto">
              <Shield className="h-4 w-4 shrink-0 text-muted-foreground" />
              {ROLE_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  onClick={() => handleRoleFilterChange(option.value)}
                  className={`shrink-0 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
                    roleFilter === option.value
                      ? 'bg-primary text-primary-foreground shadow-soft'
                      : 'bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="p-8">
              <div className="space-y-4">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="h-16 shimmer rounded-xl" />
                ))}
              </div>
            </div>
          ) : staff.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="relative mb-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/30">
                  <UserRound className="h-8 w-8 text-muted-foreground/50" />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  +
                </div>
              </div>
              <p className="font-display text-lg font-medium text-foreground">
                {roleFilter ? `No ${ROLE_LABELS[roleFilter] || roleFilter} staff found` : 'No staff yet'}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                {roleFilter ? 'Try a different role filter' : 'Start building your team'}
              </p>
              {!roleFilter && (
                <Button
                  className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-medium shadow-soft"
                  onClick={handleOpenCreate}
                >
                  Add staff
                </Button>
              )}
            </div>
          ) : (
            <>
              {/* Mobile card view */}
              <div className="space-y-3 p-4 lg:hidden">
                {staff.map((member) => (
                  <div
                    key={member.id}
                    className="group cursor-pointer rounded-xl border border-border/50 bg-secondary/30 p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-soft"
                    onClick={() => handleEdit(member)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-foreground">{member.name}</p>
                          {getRoleBadge(member.role)}
                        </div>
                        <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Mail className="h-3.5 w-3.5" />
                          <span className="truncate">{member.email}</span>
                        </div>
                        {member.phone && (
                          <div className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
                            <Phone className="h-3.5 w-3.5" />
                            <span>{member.phone}</span>
                          </div>
                        )}
                      </div>
                      <ChevronRight className="h-5 w-5 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-sm text-muted-foreground">
                      {getStatusBadge(member.isActive)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop table view */}
              <div className="hidden lg:block">
                <Table>
                  <TableHeader>
                    <TableRow className="border-border/50 hover:bg-transparent">
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Name
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Role
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Contact
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Status
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {staff.map((member, index) => (
                      <TableRow
                        key={member.id}
                        className={`group cursor-pointer border-border/50 transition-colors hover:bg-secondary/30 ${
                          index % 2 === 1 ? 'bg-muted/20' : ''
                        }`}
                        onClick={() => handleEdit(member)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10 font-semibold text-primary">
                              {member.name.charAt(0).toUpperCase()}
                            </div>
                            <div>
                              <p className="font-medium text-foreground">
                                {member.name}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{getRoleBadge(member.role)}</TableCell>
                        <TableCell>
                          <div className="space-y-1">
                            <p className="flex items-center gap-1.5 text-sm">
                              <Mail className="h-3.5 w-3.5 text-muted-foreground" />
                              {member.email}
                            </p>
                            {member.phone && (
                              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                                <Phone className="h-3.5 w-3.5" />
                                {member.phone}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(member.isActive)}</TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-9 w-9 rounded-lg opacity-0 transition-all group-hover:opacity-100"
                              >
                                <MoreHorizontal className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                              align="end"
                              className="w-48 rounded-xl border-border/50 p-2 shadow-soft-lg"
                            >
                              <DropdownMenuItem
                                onClick={() => handleEdit(member)}
                                className="cursor-pointer rounded-lg px-3 py-2"
                              >
                                Edit Staff
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleToggleActive(member)}
                                className="cursor-pointer rounded-lg px-3 py-2"
                              >
                                {member.isActive ? 'Deactivate' : 'Activate'}
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => handleDelete(member)}
                                className="cursor-pointer rounded-lg px-3 py-2 text-destructive focus:text-destructive"
                              >
                                Delete Staff
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Pagination footer */}
              <div className="flex items-center justify-between border-t border-border/50 px-6 py-3">
                <p className="text-sm text-muted-foreground">
                  Showing {staff.length} of {totalCount} staff
                </p>
                <Pagination
                  page={page}
                  totalPages={totalPages}
                  onPageChange={setPage}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* Staff Modal */}
      <Dialog open={isModalOpen} onOpenChange={(open) => !open && handleCloseModal()}>
        <DialogContent className="sm:max-w-[500px] rounded-2xl">
          <DialogHeader>
            <DialogTitle>
              {selectedStaff ? 'Edit Staff' : 'New Staff'}
            </DialogTitle>
            <DialogDescription>
              {selectedStaff
                ? 'Update the staff member details below.'
                : 'Fill in the details to add a new staff member.'}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="staff-name">Name</Label>
              <Input
                id="staff-name"
                placeholder="Full name"
                value={formData.name}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, name: e.target.value }))
                }
                className="h-10 rounded-lg"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="staff-email">Email</Label>
              <Input
                id="staff-email"
                type="email"
                placeholder="email@example.com"
                value={formData.email}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, email: e.target.value }))
                }
                className="h-10 rounded-lg"
              />
            </div>

            {!selectedStaff && (
              <div className="grid gap-2">
                <Label htmlFor="staff-password">Password</Label>
                <Input
                  id="staff-password"
                  type="password"
                  placeholder="Minimum 6 characters"
                  value={formData.password}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      password: e.target.value,
                    }))
                  }
                  className="h-10 rounded-lg"
                />
              </div>
            )}

            <div className="grid gap-2">
              <Label htmlFor="staff-role">Role</Label>
              <Select
                value={formData.role}
                onValueChange={(value) =>
                  setFormData((prev) => ({ ...prev, role: value }))
                }
              >
                <SelectTrigger id="staff-role" className="h-10 rounded-lg">
                  <SelectValue placeholder="Select a role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="PROFESSIONAL">Professional</SelectItem>
                  <SelectItem value="ADMIN">Admin</SelectItem>
                  <SelectItem value="RECEPTIONIST">Receptionist</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-2">
              <Label htmlFor="staff-phone">Phone</Label>
              <Input
                id="staff-phone"
                placeholder="Phone number"
                value={formData.phone}
                onChange={(e) =>
                  setFormData((prev) => ({ ...prev, phone: e.target.value }))
                }
                className="h-10 rounded-lg"
              />
            </div>

          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={handleCloseModal}
              className="rounded-xl"
            >
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={isSaving || !formData.name || !formData.email || (!selectedStaff && !formData.password)}
              className="rounded-xl bg-primary shadow-soft"
            >
              {isSaving
                ? selectedStaff
                  ? 'Updating...'
                  : 'Creating...'
                : selectedStaff
                  ? 'Update Staff'
                  : 'Create Staff'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
