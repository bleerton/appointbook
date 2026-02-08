import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuthStore } from '@/stores/authStore';
import { Building2, User, Clock, Shield, Check, Loader2, AlertCircle } from 'lucide-react';
import { WeeklyScheduleEditor } from '@/components/schedule/WeeklyScheduleEditor';
import {
  getWorkPeriods,
  setWeekSchedule,
  initializeDefaultSchedule,
  type WorkPeriod,
  type WeekSchedule,
} from '@/api/workPeriods.api';
import { settingsApi } from '@/api/settings.api';
import { usersApi } from '@/api/users.api';

export function SettingsPage() {
  const [searchParams] = useSearchParams();
  const initialTab = searchParams.get('tab') || 'schedule';
  const { user } = useAuthStore();
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  // Business settings state
  const [businessName, setBusinessName] = useState('');
  const [workStart, setWorkStart] = useState('');
  const [workEnd, setWorkEnd] = useState('');
  const [isLoadingSettings, setIsLoadingSettings] = useState(true);
  const [settingsError, setSettingsError] = useState<string | null>(null);

  // Profile settings state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [savedProfile, setSavedProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Schedule state
  const [workPeriods, setWorkPeriods] = useState<WorkPeriod[]>([]);
  const [isLoadingSchedule, setIsLoadingSchedule] = useState(true);
  const [scheduleError, setScheduleError] = useState<string | null>(null);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);

  // Load settings and work periods on mount
  useEffect(() => {
    loadSettings();
    loadWorkPeriods();
  }, []);

  const loadSettings = async () => {
    try {
      setIsLoadingSettings(true);
      setSettingsError(null);
      const { data } = await settingsApi.get();
      setBusinessName(data.businessName);
      setWorkStart(data.workStart);
      setWorkEnd(data.workEnd);
    } catch {
      setSettingsError('Failed to load business settings');
    } finally {
      setIsLoadingSettings(false);
    }
  };

  const loadWorkPeriods = async () => {
    try {
      setIsLoadingSchedule(true);
      setScheduleError(null);
      const periods = await getWorkPeriods();
      setWorkPeriods(periods);
    } catch {
      setScheduleError('Failed to load schedule');
    } finally {
      setIsLoadingSchedule(false);
    }
  };

  const handleSaveSchedule = async (schedule: WeekSchedule) => {
    try {
      setIsSavingSchedule(true);
      setScheduleError(null);
      const updatedPeriods = await setWeekSchedule(schedule);
      setWorkPeriods(updatedPeriods);
    } catch (error: any) {
      setScheduleError(error.response?.data?.error || 'Failed to save schedule');
      throw error;
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleInitializeSchedule = async () => {
    try {
      setIsSavingSchedule(true);
      setScheduleError(null);
      const periods = await initializeDefaultSchedule();
      setWorkPeriods(periods);
    } catch {
      setScheduleError('Failed to initialize schedule');
    } finally {
      setIsSavingSchedule(false);
    }
  };

  const handleSaveBusinessSettings = async () => {
    if (workStart && workEnd && workStart >= workEnd) {
      setSaveError('Closing time must be after opening time');
      return;
    }
    try {
      setIsSaving(true);
      setSaveError(null);
      const { data } = await settingsApi.update({
        businessName,
        workStart,
        workEnd,
      });
      setBusinessName(data.businessName);
      setWorkStart(data.workStart);
      setWorkEnd(data.workEnd);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (error: any) {
      setSaveError(error.response?.data?.error || 'Failed to save settings');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user?.id) return;
    if (!name.trim()) {
      setProfileError('Name is required');
      return;
    }
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setProfileError('Please enter a valid email address');
      return;
    }
    try {
      setIsSavingProfile(true);
      setProfileError(null);
      await usersApi.update(user.id, { name, email });
      setSavedProfile(true);
      setTimeout(() => setSavedProfile(false), 2000);
    } catch (error: any) {
      setProfileError(error.response?.data?.error || 'Failed to update profile');
    } finally {
      setIsSavingProfile(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="animate-fade-in">
        <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
          Settings
        </h1>
        <p className="mt-1 text-muted-foreground">
          Manage your account and business preferences
        </p>
      </div>

      {/* Tabs */}
      <div className="animate-fade-in stagger-1">
        <Tabs defaultValue={initialTab} className="space-y-6">
          <TabsList className="h-12 w-full justify-start gap-1 rounded-xl bg-secondary/50 p-1 sm:w-auto">
            <TabsTrigger
              value="schedule"
              className="h-10 rounded-lg px-4 data-[state=active]:bg-card data-[state=active]:shadow-soft"
            >
              <Clock className="mr-2 h-4 w-4" />
              Schedule
            </TabsTrigger>
            <TabsTrigger
              value="business"
              className="h-10 rounded-lg px-4 data-[state=active]:bg-card data-[state=active]:shadow-soft"
            >
              <Building2 className="mr-2 h-4 w-4" />
              Business
            </TabsTrigger>
            <TabsTrigger
              value="profile"
              className="h-10 rounded-lg px-4 data-[state=active]:bg-card data-[state=active]:shadow-soft"
            >
              <User className="mr-2 h-4 w-4" />
              Profile
            </TabsTrigger>
          </TabsList>

          {/* Schedule Settings */}
          <TabsContent value="schedule" className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
              <div className="border-b border-border/50 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/10">
                      <Clock className="h-5 w-5 text-success" />
                    </div>
                    <div>
                      <h2 className="font-display text-lg font-medium text-foreground">
                        Weekly Schedule
                      </h2>
                      <p className="text-sm text-muted-foreground">
                        Set your availability for each day of the week
                      </p>
                    </div>
                  </div>
                  {workPeriods.length === 0 && !isLoadingSchedule && (
                    <Button
                      onClick={handleInitializeSchedule}
                      disabled={isSavingSchedule}
                      variant="outline"
                      className="h-9 rounded-lg"
                    >
                      {isSavingSchedule ? (
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      ) : null}
                      Initialize Default
                    </Button>
                  )}
                </div>
              </div>

              <div className="p-6">
                {isLoadingSchedule ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : scheduleError ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                    <p className="text-destructive font-medium">{scheduleError}</p>
                    <Button
                      onClick={loadWorkPeriods}
                      variant="outline"
                      className="mt-4"
                    >
                      Try Again
                    </Button>
                  </div>
                ) : (
                  <WeeklyScheduleEditor
                    workPeriods={workPeriods}
                    onSave={handleSaveSchedule}
                    isSaving={isSavingSchedule}
                  />
                )}
              </div>
            </div>
          </TabsContent>

          {/* Business Settings */}
          <TabsContent value="business" className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
              <div className="border-b border-border/50 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
                    <Building2 className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-medium text-foreground">
                      Business Settings
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Configure your business information
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6">
                {isLoadingSettings ? (
                  <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : settingsError ? (
                  <div className="flex flex-col items-center justify-center py-12 text-center">
                    <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                    <p className="text-destructive font-medium">{settingsError}</p>
                    <Button
                      onClick={loadSettings}
                      variant="outline"
                      className="mt-4"
                    >
                      Try Again
                    </Button>
                  </div>
                ) : (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-sm font-medium">
                        Business Name
                      </Label>
                      <Input
                        id="businessName"
                        value={businessName}
                        onChange={(e) => setBusinessName(e.target.value)}
                        className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="space-y-2">
                        <Label htmlFor="workStart" className="text-sm font-medium">
                          Opening Time
                        </Label>
                        <Input
                          id="workStart"
                          type="time"
                          value={workStart}
                          onChange={(e) => setWorkStart(e.target.value)}
                          className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="workEnd" className="text-sm font-medium">
                          Closing Time
                        </Label>
                        <Input
                          id="workEnd"
                          type="time"
                          value={workEnd}
                          onChange={(e) => setWorkEnd(e.target.value)}
                          className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                        />
                      </div>
                    </div>

                    {saveError && (
                      <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                        <AlertCircle className="h-4 w-4 shrink-0" />
                        {saveError}
                      </div>
                    )}

                    <Button
                      onClick={handleSaveBusinessSettings}
                      disabled={isSaving}
                      className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                          Saving...
                        </>
                      ) : saved ? (
                        <>
                          <Check className="mr-2 h-4 w-4" />
                          Saved!
                        </>
                      ) : (
                        'Save Changes'
                      )}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Profile Settings */}
          <TabsContent value="profile" className="space-y-6">
            <div className="overflow-hidden rounded-2xl border border-border/50 bg-card shadow-soft">
              <div className="border-b border-border/50 px-6 py-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/10">
                    <User className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <h2 className="font-display text-lg font-medium text-foreground">
                      Profile Settings
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Update your personal information
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-6 p-6">
                <div className="flex items-center gap-6">
                  <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
                    {name?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{name || 'User'}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {email || 'No email'}
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="name" className="text-sm font-medium">
                    Full Name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email" className="text-sm font-medium">
                    Email Address
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="h-11 rounded-xl border-border/50 bg-secondary/50 transition-all duration-200 focus:border-primary focus:bg-background focus:ring-2 focus:ring-primary/20"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-sm font-medium">Role</Label>
                  <div className="flex h-11 items-center gap-2 rounded-xl bg-secondary/50 px-4">
                    <Shield className="h-4 w-4 text-primary" />
                    <span className="font-medium">{user?.role || 'ADMIN'}</span>
                  </div>
                </div>

                {profileError && (
                  <div className="flex items-center gap-2 rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive">
                    <AlertCircle className="h-4 w-4 shrink-0" />
                    {profileError}
                  </div>
                )}

                <Button
                  onClick={handleSaveProfile}
                  disabled={isSavingProfile}
                  className="h-11 rounded-xl bg-primary px-5 shadow-soft transition-all duration-200 hover:shadow-soft-lg"
                >
                  {isSavingProfile ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Saving...
                    </>
                  ) : savedProfile ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Saved!
                    </>
                  ) : (
                    'Update Profile'
                  )}
                </Button>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
