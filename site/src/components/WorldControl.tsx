import { useState } from "react";
import { RotateCcw, Save, Cloud, Sun, Moon, Zap } from "lucide-react";
import { Button } from "./ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { setWeather, setTime, saveWorld, restartServer } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const WorldControl = () => {
  const [weather, setWeatherState] = useState<"clear" | "rain" | "thunder">("clear");
  const [time, setTimeState] = useState<"day" | "night">("day");
  const queryClient = useQueryClient();

  const weatherMutation = useMutation({
    mutationFn: (weather: string) => setWeather(weather),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['world'] });
      toast({
        title: "Weather Changed",
        description: "Weather has been updated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to change weather",
        variant: "destructive",
      });
    },
  });

  const timeMutation = useMutation({
    mutationFn: (time: string) => setTime(time),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['world'] });
      toast({
        title: "Time Changed",
        description: "Time has been updated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to change time",
        variant: "destructive",
      });
    },
  });

  const saveMutation = useMutation({
    mutationFn: saveWorld,
    onSuccess: () => {
      toast({
        title: "World Saved",
        description: "World has been saved successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to save world",
        variant: "destructive",
      });
    },
  });

  const restartMutation = useMutation({
    mutationFn: restartServer,
    onSuccess: () => {
      toast({
        title: "Server Restart",
        description: "Server restart initiated",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to restart server",
        variant: "destructive",
      });
    },
  });

  const weatherIcons = {
    clear: <Sun className="w-4 h-4" />,
    rain: <Cloud className="w-4 h-4" />,
    thunder: <Zap className="w-4 h-4" />,
  };

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.1s' }}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-accent/20">
          <Zap className="w-5 h-5 text-accent" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">World Control</h2>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Button 
            variant="control" 
            className="h-14 flex-col gap-1"
            onClick={() => restartMutation.mutate()}
            disabled={restartMutation.isPending}
          >
            <RotateCcw className="w-5 h-5" />
            <span className="text-xs">Restart Server</span>
          </Button>
          <Button 
            variant="control" 
            className="h-14 flex-col gap-1"
            onClick={() => saveMutation.mutate()}
            disabled={saveMutation.isPending}
          >
            <Save className="w-5 h-5" />
            <span className="text-xs">Save World</span>
          </Button>
        </div>

        <div className="pt-4 border-t border-border/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Weather Control</p>
          <div className="grid grid-cols-3 gap-2">
            {(["clear", "rain", "thunder"] as const).map((w) => (
              <Button
                key={w}
                variant={weather === w ? "default" : "outline"}
                size="sm"
                onClick={() => {
                  setWeatherState(w);
                  weatherMutation.mutate(w);
                }}
                className="flex items-center justify-center gap-1.5 text-xs capitalize min-w-0"
                disabled={weatherMutation.isPending}
              >
                {weatherIcons[w]}
                <span className="truncate">{w}</span>
              </Button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-border/30">
          <p className="text-xs text-muted-foreground uppercase tracking-wider mb-3">Time Control</p>
          <div className="flex gap-2">
            <Button
              variant={time === "day" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setTimeState("day");
                timeMutation.mutate("day");
              }}
              className="flex-1"
              disabled={timeMutation.isPending}
            >
              <Sun className="w-4 h-4" />
              <span>Day</span>
            </Button>
            <Button
              variant={time === "night" ? "default" : "outline"}
              size="sm"
              onClick={() => {
                setTimeState("night");
                timeMutation.mutate("night");
              }}
              className="flex-1"
              disabled={timeMutation.isPending}
            >
              <Moon className="w-4 h-4" />
              <span>Night</span>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorldControl;
