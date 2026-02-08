import { Button } from '@/components/ui/button';

const monthLabels = ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'];
const barValues = [40, 65, 45, 80, 55, 70, 48, 62, 75, 50, 68, 85];

export function ClientAnalytics() {
    return (
        <div className="rounded-2xl border border-border/50 bg-card p-6 shadow-soft h-full">
            <div className="flex items-center justify-between mb-6">
                <h3 className="font-display text-lg font-semibold text-foreground">Client Analytics</h3>
                <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="h-8 rounded-full text-xs">7D</Button>
                    <Button variant="ghost" size="sm" className="h-8 rounded-full text-xs text-muted-foreground">30D</Button>
                    <Button variant="ghost" size="sm" className="h-8 rounded-full text-xs text-muted-foreground">90D</Button>
                </div>
            </div>

            <div className="relative h-64 w-full">
                {/* Y-axis labels */}
                <div className="absolute left-0 top-0 bottom-6 flex flex-col justify-between text-[10px] text-muted-foreground font-medium w-8">
                    <span>100%</span>
                    <span className="translate-y-1/2">50%</span>
                    <span>0%</span>
                </div>

                {/* Grid lines */}
                <div className="absolute left-9 right-0 top-0 bottom-6">
                    <div className="absolute top-0 left-0 right-0 border-t border-dashed border-border/50" />
                    <div className="absolute top-1/2 left-0 right-0 border-t border-dashed border-border/50" />
                    <div className="absolute bottom-0 left-0 right-0 border-t border-border/50" />
                </div>

                {/* Bar chart area */}
                <div className="absolute left-9 right-0 top-0 bottom-6 flex items-end gap-1.5">
                    {barValues.map((height, i) => (
                        <div key={i} className="group relative flex-1 h-full flex flex-col items-center justify-end">
                            <div
                                className="w-full rounded-t-md transition-all duration-300 group-hover:opacity-100"
                                style={{
                                    height: `${height}%`,
                                    opacity: i % 2 === 0 ? 0.7 : 1,
                                    backgroundColor: 'hsl(var(--primary))',
                                }}
                            />
                            {/* Hover tooltip */}
                            <div className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 rounded-md bg-foreground px-2 py-0.5 text-[10px] font-medium text-background opacity-0 transition-opacity group-hover:opacity-100">
                                {height}%
                            </div>
                        </div>
                    ))}
                </div>

                {/* Month labels */}
                <div className="absolute left-9 right-0 bottom-0 h-5 flex items-center">
                    {monthLabels.map((label, i) => (
                        <div key={i} className="flex-1 text-center text-[10px] font-medium text-muted-foreground">
                            {label}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
