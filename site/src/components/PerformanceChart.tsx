import { Activity } from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";
import { useQuery } from "@tanstack/react-query";
import { getPerformance } from "@/lib/api";

const PerformanceChart = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['performance'],
    queryFn: getPerformance,
    refetchInterval: 2000, // Update every 2 seconds
  });

  const history = data?.history || [];
  const chartData = history.slice(-20).map((item: any) => ({
    time: new Date(item.time).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' }),
    cpu: Math.round(item.cpu || 0),
    ram: Math.round(item.ram || 0),
    tps: item.tps || 20,
  }));

  const cpuPercent = Math.round(data?.cpu || 0);
  const ramPercent = Math.round(data?.ram || 0);
  const tps = data?.tps || 20.0;

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.15s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-accent/20">
          <Activity className="w-5 h-5 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Performance</h2>
        <div className="ml-auto flex items-center gap-4 text-xs">
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-primary" />
            <span className="text-muted-foreground">CPU</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2 h-2 rounded-full bg-accent" />
            <span className="text-muted-foreground">RAM</span>
          </div>
        </div>
      </div>

      {isLoading || chartData.length === 0 ? (
        <div className="h-[180px] flex items-center justify-center text-muted-foreground text-sm">
          Loading performance data...
        </div>
      ) : (
        <div className="h-[180px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="cpuGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(270 70% 60%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(270 70% 60%)" stopOpacity={0} />
                </linearGradient>
                <linearGradient id="ramGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(280 80% 65%)" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="hsl(280 80% 65%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis 
                dataKey="time" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(260 15% 55%)', fontSize: 10 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: 'hsl(260 15% 55%)', fontSize: 10 }}
                domain={[0, 100]}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'hsl(260 25% 10%)',
                  border: '1px solid hsl(260 30% 20%)',
                  borderRadius: '8px',
                  fontSize: '12px',
                }}
                labelStyle={{ color: 'hsl(270 20% 95%)' }}
              />
              <Area
                type="monotone"
                dataKey="cpu"
                stroke="hsl(270 70% 60%)"
                strokeWidth={2}
                fill="url(#cpuGradient)"
              />
              <Area
                type="monotone"
                dataKey="ram"
                stroke="hsl(280 80% 65%)"
                strokeWidth={2}
                fill="url(#ramGradient)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-4 pt-4 border-t border-border/30 grid grid-cols-3 gap-4 text-center">
        <div>
          <p className="text-2xl font-bold text-success">{tps.toFixed(1)}</p>
          <p className="text-xs text-muted-foreground">TPS</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{cpuPercent}%</p>
          <p className="text-xs text-muted-foreground">CPU</p>
        </div>
        <div>
          <p className="text-2xl font-bold text-foreground">{ramPercent}%</p>
          <p className="text-xs text-muted-foreground">RAM</p>
        </div>
      </div>
    </div>
  );
};

export default PerformanceChart;
