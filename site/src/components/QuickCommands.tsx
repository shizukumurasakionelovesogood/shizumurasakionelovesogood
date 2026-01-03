import { useState } from "react";
import { Command, Play, Sparkles, MessageSquare } from "lucide-react";
import { Button } from "./ui/button";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { executeCommand } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const commands = [
  { icon: MessageSquare, label: "Broadcast", command: "say Hello from web!", color: "text-primary" },
  { icon: Sparkles, label: "Clear Weather", command: "weather clear", color: "text-accent" },
  { icon: Play, label: "Save World", command: "save-all", color: "text-success" },
  { icon: Command, label: "List Players", command: "list", color: "text-primary" },
];

const QuickCommands = () => {
  const [customCommand, setCustomCommand] = useState("");
  const queryClient = useQueryClient();

  const executeMutation = useMutation({
    mutationFn: executeCommand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['console'] });
      toast({
        title: "Command Executed",
        description: "Command has been executed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to execute command",
        variant: "destructive",
      });
    },
  });

  const executeCommandHandler = (cmd: string) => {
    if (!cmd || !cmd.trim()) {
      toast({
        title: "Error",
        description: "Command cannot be empty",
        variant: "destructive",
      });
      return;
    }
    // Remove leading slash if present (Bukkit commands don't need it for console)
    const command = cmd.trim().startsWith("/") ? cmd.trim().substring(1) : cmd.trim();
    executeMutation.mutate(command);
  };

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.25s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-warning/20">
          <Command className="w-5 h-5 text-warning" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Quick Commands</h2>
      </div>

      <div className="grid grid-cols-2 gap-2 mb-4">
        {commands.map((cmd) => (
          <Button
            key={cmd.label}
            variant="outline"
            size="sm"
            className="justify-start gap-2 h-10"
            onClick={() => executeCommandHandler(cmd.command)}
            disabled={executeMutation.isPending}
          >
            <cmd.icon className={`w-4 h-4 ${cmd.color}`} />
            <span className="text-xs">{cmd.label}</span>
          </Button>
        ))}
      </div>

      <div className="flex gap-2">
        <input
          type="text"
          value={customCommand}
          onChange={(e) => setCustomCommand(e.target.value)}
          placeholder="Custom command..."
          className="flex-1 bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 text-sm font-mono text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && customCommand.trim()) {
              executeCommandHandler(customCommand.trim());
              setCustomCommand("");
            }
          }}
          disabled={executeMutation.isPending}
        />
        <Button
          size="icon"
          onClick={() => {
            if (customCommand.trim()) {
              executeCommandHandler(customCommand.trim());
              setCustomCommand("");
            }
          }}
          disabled={executeMutation.isPending || !customCommand.trim()}
        >
          <Play className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default QuickCommands;
