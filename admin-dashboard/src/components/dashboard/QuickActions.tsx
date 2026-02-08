import { Users, CalendarPlus, CalendarDays } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';

export function QuickActions() {
    const navigate = useNavigate();

    const actions = [
        {
            label: 'Add New Client',
            icon: Users,
            actionLabel: 'Add',
            onClick: () => navigate('/clients'),
        },
        {
            label: 'Schedule Appointment',
            icon: CalendarPlus,
            actionLabel: 'Add',
            onClick: () => navigate('/appointments'),
        },
        {
            label: 'View Calendar',
            icon: CalendarDays,
            actionLabel: 'View',
            onClick: () => navigate('/calendar'),
        },
    ];

    return (
        <div className="rounded-[20px] border border-border/40 bg-white p-6 shadow-sm">
            <h3 className="font-display text-lg font-semibold text-foreground mb-6">Quick Actions</h3>
            <div className="flex flex-col gap-4">
                {actions.map((action) => (
                    <div
                        key={action.label}
                        className="flex items-center justify-between group"
                    >
                        <div className="flex items-center gap-3">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gray-50 text-muted-foreground transition-colors group-hover:bg-primary/10 group-hover:text-primary">
                                <action.icon className="h-4 w-4" />
                            </div>
                            <span className="text-sm font-medium text-foreground">{action.label}</span>
                        </div>

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={action.onClick}
                            className="h-8 rounded-full px-4 text-xs font-medium hover:bg-primary hover:text-primary-foreground transition-colors"
                        >
                            {action.actionLabel}
                        </Button>
                    </div>
                ))}
            </div>
        </div>
    );
}
