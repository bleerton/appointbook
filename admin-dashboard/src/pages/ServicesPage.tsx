import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Clock, DollarSign, Briefcase, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { formatCurrency } from '@/lib/utils';
import * as servicesApi from '@/api/services.api';
import type { Service } from '@/types';

const defaultColors = [
  '#4F7942', // Sage green
  '#E07A5F', // Coral
  '#6B8E23', // Olive
  '#F4A261', // Sandy brown
  '#81B29A', // Seafoam
  '#F2CC8F', // Gold
  '#3D405B', // Charcoal
  '#577590', // Steel blue
];

export function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  // Form state
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [duration, setDuration] = useState('30');
  const [price, setPrice] = useState('0');
  const [color, setColor] = useState(defaultColors[0]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (selectedService) {
      setName(selectedService.name);
      setDescription(selectedService.description || '');
      setDuration(selectedService.duration.toString());
      setPrice(selectedService.price.toString());
      setColor(selectedService.color);
    } else {
      resetForm();
    }
  }, [selectedService, isModalOpen]);

  function resetForm() {
    setName('');
    setDescription('');
    setDuration('30');
    setPrice('0');
    setColor(defaultColors[Math.floor(Math.random() * defaultColors.length)]);
  }

  async function loadServices() {
    setIsLoading(true);
    try {
      const data = await servicesApi.getServices();
      setServices(data);
    } catch {
      // Handled gracefully - services list will remain empty
    } finally {
      setIsLoading(false);
    }
  }

  function handleEdit(service: Service) {
    setSelectedService(service);
    setIsModalOpen(true);
  }

  function handleCloseModal() {
    setSelectedService(null);
    setIsModalOpen(false);
  }

  async function handleSubmit() {
    if (!name || !duration || !price) return;

    setIsSaving(true);
    try {
      const data = {
        name,
        description: description || undefined,
        duration: parseInt(duration, 10),
        price: parseFloat(price),
        color,
      };

      if (selectedService) {
        await servicesApi.updateService(selectedService.id, data);
      } else {
        await servicesApi.createService(data);
      }
      loadServices();
      handleCloseModal();
    } catch {
      // Save failed - modal stays open for retry
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this service?')) return;

    try {
      await servicesApi.deleteService(id);
      loadServices();
    } catch {
      // Delete failed silently
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
              Services
            </h1>
            <p className="mt-1 text-muted-foreground">
              Manage the services you offer
            </p>
          </div>
          <Button
            onClick={() => setIsModalOpen(true)}
            className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
          >
            <Plus className="mr-2 h-4 w-4" />
            New Service
          </Button>
        </div>
      </div>

      {/* Content */}
      <div className="animate-fade-in stagger-1">
        <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
          {isLoading ? (
            <div className="p-8">
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div key={i} className="h-20 shimmer rounded-xl" />
                ))}
              </div>
            </div>
          ) : services.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-muted">
                <Briefcase className="h-8 w-8 text-muted-foreground" />
              </div>
              <p className="font-display text-lg font-medium text-foreground">No services yet</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Add your first service to start booking appointments
              </p>
              <Button
                className="mt-4 h-10 rounded-xl bg-primary px-4 text-sm font-medium shadow-soft"
                onClick={() => setIsModalOpen(true)}
              >
                Add service
              </Button>
            </div>
          ) : (
            <>
              {/* Mobile card view */}
              <div className="space-y-3 p-4 lg:hidden">
                {services.map((service) => (
                  <div
                    key={service.id}
                    className="group rounded-xl border border-border/50 bg-secondary/30 p-4 transition-all duration-200 hover:border-primary/20 hover:shadow-soft"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-11 w-11 items-center justify-center rounded-xl"
                          style={{ backgroundColor: service.color + '20' }}
                        >
                          <Briefcase className="h-5 w-5" style={{ color: service.color }} />
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{service.name}</p>
                          {service.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {service.description}
                            </p>
                          )}
                        </div>
                      </div>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 rounded-lg"
                          >
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent
                          align="end"
                          className="w-40 rounded-xl border-border/50 p-2 shadow-soft-lg"
                        >
                          <DropdownMenuItem
                            onClick={() => handleEdit(service)}
                            className="cursor-pointer rounded-lg px-3 py-2"
                          >
                            <Pencil className="mr-2 h-4 w-4" />
                            Edit
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => handleDelete(service.id)}
                            className="cursor-pointer rounded-lg px-3 py-2 text-destructive focus:text-destructive"
                          >
                            <Trash2 className="mr-2 h-4 w-4" />
                            Delete
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-border/50 pt-3 text-sm">
                      <div className="flex items-center gap-1.5 text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{service.duration} min</span>
                      </div>
                      <div className="flex items-center gap-1 font-medium text-foreground">
                        <DollarSign className="h-4 w-4 text-success" />
                        <span>{service.price.toFixed(2)}</span>
                      </div>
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
                        Service
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Description
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Duration
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Price
                      </TableHead>
                      <TableHead className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {services.map((service) => (
                      <TableRow
                        key={service.id}
                        className="group border-border/50 transition-colors hover:bg-secondary/30"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div
                              className="flex h-10 w-10 items-center justify-center rounded-xl"
                              style={{ backgroundColor: service.color + '20' }}
                            >
                              <Briefcase className="h-5 w-5" style={{ color: service.color }} />
                            </div>
                            <span className="font-medium text-foreground">{service.name}</span>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-[300px]">
                          <span className="text-muted-foreground line-clamp-2">
                            {service.description || '-'}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1.5">
                            <Clock className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{service.duration} min</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="text-lg font-semibold text-foreground">
                            {formatCurrency(service.price)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-lg"
                              onClick={() => handleEdit(service)}
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
                              onClick={() => handleDelete(service.id)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Modal */}
      <Dialog open={isModalOpen} onOpenChange={handleCloseModal}>
        <DialogContent className="max-w-[95vw] rounded-2xl border-border/50 p-0 shadow-soft-lg sm:max-w-lg">
          <DialogHeader className="border-b border-border/50 px-6 py-4">
            <DialogTitle className="font-display text-xl font-medium">
              {selectedService ? 'Edit Service' : 'New Service'}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-5 px-6 py-4">
            <div className="space-y-2">
              <Label htmlFor="name" className="text-sm font-medium">
                Service Name *
              </Label>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., General Consultation"
                className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief description of the service"
                className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="duration" className="text-sm font-medium">
                  Duration (min) *
                </Label>
                <Input
                  id="duration"
                  type="number"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value)}
                  min="15"
                  step="15"
                  className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="price" className="text-sm font-medium">
                  Price ($) *
                </Label>
                <Input
                  id="price"
                  type="number"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  min="0"
                  step="0.01"
                  className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-medium">Color</Label>
              <div className="flex flex-wrap gap-2">
                {defaultColors.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setColor(c)}
                    className={`h-10 w-10 rounded-xl transition-all duration-200 ${
                      color === c
                        ? 'ring-2 ring-primary ring-offset-2 ring-offset-background'
                        : 'hover:scale-110'
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
                <div className="relative">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="absolute inset-0 h-10 w-10 cursor-pointer opacity-0"
                  />
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl border-2 border-dashed border-border text-muted-foreground hover:border-primary hover:text-primary"
                  >
                    <Plus className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-border/50 px-6 py-4">
            <div className="flex w-full flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                variant="outline"
                onClick={handleCloseModal}
                className="h-11 rounded-xl border-border/50"
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={isSaving || !name || !duration || !price}
                className="h-11 rounded-xl bg-primary shadow-soft transition-all duration-200 hover:shadow-soft-lg"
              >
                {isSaving
                  ? 'Saving...'
                  : selectedService
                  ? 'Save Changes'
                  : 'Create Service'}
              </Button>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
