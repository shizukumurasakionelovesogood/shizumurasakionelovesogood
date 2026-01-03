import { useState } from "react";
import { Archive, Download, Trash2, Plus, Clock, HardDrive } from "lucide-react";
import { Button } from "./ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getBackups, createBackup } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const BackupManager = () => {
  const queryClient = useQueryClient();
  
  const { data, isLoading } = useQuery({
    queryKey: ['backups'],
    queryFn: getBackups,
    refetchInterval: 5000, // Update every 5 seconds
  });

  const createMutation = useMutation({
    mutationFn: createBackup,
    onSuccess: () => {
      toast({
        title: "Backup Created",
        description: "Backup has been initiated, please wait...",
      });
      // Wait 3 seconds for backup to complete, then refresh
      setTimeout(() => {
        queryClient.invalidateQueries({ queryKey: ['backups'] });
      }, 3000);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create backup",
        variant: "destructive",
      });
    },
  });

  const backups = data?.backups || [];

  const createBackupHandler = () => {
    createMutation.mutate();
  };

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.35s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-primary/20">
          <Archive className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Backups</h2>
        <Button
          size="sm"
          className="ml-auto"
          onClick={createBackupHandler}
          disabled={createMutation.isPending}
        >
          <Plus className="w-4 h-4" />
          {createMutation.isPending ? "Creating..." : "New"}
        </Button>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading backups...</div>
      ) : backups.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">No backups found</div>
      ) : (
        <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
          {backups.map((backup: any, index: number) => (
            <div
              key={backup.id || backup.name}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/20 hover:bg-secondary/50 transition-all duration-300 animate-fade-in group"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="p-2 rounded-lg bg-muted/50">
                <HardDrive className="w-4 h-4 text-muted-foreground" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-sm text-foreground truncate">{backup.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded ${
                    backup.type === 'auto' 
                      ? 'bg-accent/20 text-accent' 
                      : 'bg-primary/20 text-primary'
                  }`}>
                    {backup.type || 'manual'}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-0.5">
                  <span className="text-xs text-muted-foreground flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {backup.date}
                  </span>
                  <span className="text-xs text-muted-foreground">{backup.size}</span>
                </div>
              </div>
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <Download className="w-4 h-4" />
                </Button>
                <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default BackupManager;
