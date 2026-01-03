import { useEffect, useState } from "react";
import { Server, Cpu, HardDrive, Users } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getStatus } from "@/lib/api";

const ServerStatus = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['serverStatus'],
    queryFn: getStatus,
    refetchInterval: 2000, // Update every 2 seconds
  });

  if (isLoading || !data) {
    return (
      <div className="glass-panel p-6 glow-border animate-slide-up">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/20">
            <Server className="w-5 h-5 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Server Status</h2>
          <div className="ml-auto flex items-center gap-2">
            <span className="text-sm text-muted-foreground">Loading...</span>
          </div>
        </div>
      </div>
    );
  }

  const isOnline = data.online !== false;
  const players = data.players || 0;
  const maxPlayers = data.maxPlayers || 0;
  const cpuPercent = Math.round(data.cpu || 0);
  const ramUsed = Math.round(data.ramUsed || 0);
  const ramTotal = Math.round(data.ramTotal || 0);
  const ramPercent = Math.round(data.ramPercent || 0);

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/20">
          <Server className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Server Status</h2>
        <div className="ml-auto flex items-center gap-2">
          <div className={`status-indicator ${isOnline ? 'status-online' : 'status-offline'}`} />
          <span className={`text-sm font-medium ${isOnline ? 'text-success' : 'text-destructive'}`}>
            {isOnline ? 'Online' : 'Offline'}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4">
        <div className="bg-secondary/50 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Cpu className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">CPU</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{cpuPercent}%</div>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-500"
              style={{ width: `${Math.min(cpuPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-secondary/50 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <HardDrive className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">RAM</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{ramUsed} MB</div>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-accent to-primary rounded-full transition-all duration-500"
              style={{ width: `${Math.min(ramPercent, 100)}%` }}
            />
          </div>
        </div>

        <div className="bg-secondary/50 rounded-lg p-4 border border-border/30">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-muted-foreground" />
            <span className="text-xs text-muted-foreground uppercase tracking-wider">Players</span>
          </div>
          <div className="text-2xl font-bold text-foreground">{players}/{maxPlayers}</div>
          <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-success to-success/70 rounded-full transition-all duration-500"
              style={{ width: `${maxPlayers > 0 ? (players * 100) / maxPlayers : 0}%` }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServerStatus;
