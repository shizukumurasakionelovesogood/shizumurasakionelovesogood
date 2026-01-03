import { Puzzle, Power, Settings2, AlertCircle } from "lucide-react";
import { Button } from "./ui/button";
import { useQuery } from "@tanstack/react-query";
import { getPlugins } from "@/lib/api";

const PluginList = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['plugins'],
    queryFn: getPlugins,
    refetchInterval: 5000, // Update every 5 seconds
  });

  const plugins = data?.plugins || [];
  const enabledCount = data?.enabled || 0;

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.45s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-accent/20">
          <Puzzle className="w-5 h-5 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Plugins</h2>
        <span className="ml-auto text-xs text-muted-foreground">
          {isLoading ? "..." : `${enabledCount} active`}
        </span>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading plugins...</div>
      ) : plugins.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">No plugins found</div>
      ) : (
        <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
          {plugins.map((plugin: any, index: number) => (
            <div
              key={plugin.name}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/20 hover:bg-secondary/50 transition-all duration-300 animate-fade-in group"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className={`w-2 h-2 rounded-full ${
                plugin.status === 'enabled' ? 'bg-success' : 'bg-muted-foreground'
              }`} />
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-foreground">{plugin.name}</span>
                  {plugin.hasUpdate && (
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-warning/20 text-warning flex items-center gap-1">
                      <AlertCircle className="w-3 h-3" />
                      Update
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">v{plugin.version}</span>
              </div>

              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Settings2 className="w-4 h-4" />
                </Button>
                <Button 
                  variant="ghost" 
                  size="icon" 
                  className={`h-8 w-8 ${plugin.status === 'enabled' ? 'text-success' : 'text-muted-foreground'}`}
                >
                  <Power className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PluginList;
