import { useState, useRef, useEffect } from "react";
import { Terminal, ChevronRight } from "lucide-react";
import { Button } from "./ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getConsoleLog, executeCommand, clearConsole } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

interface ConsoleLine {
  time: string;
  type: string;
  message: string;
}

const getTypeColor = (type: string) => {
  switch (type) {
    case "success":
      return "text-success";
    case "warning":
      return "text-warning";
    case "error":
      return "text-destructive";
    case "command":
      return "text-accent";
    default:
      return "text-foreground/80";
  }
};

const ConsoleOutput = () => {
  const [command, setCommand] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['console'],
    queryFn: getConsoleLog,
    refetchInterval: 1000, // Update every second
  });

  const executeMutation = useMutation({
    mutationFn: executeCommand,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['console'] });
      setCommand("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to execute command",
        variant: "destructive",
      });
    },
  });

  const clearMutation = useMutation({
    mutationFn: clearConsole,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['console'] });
    },
  });

  const lines: ConsoleLine[] = data?.lines || [];

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!command.trim()) return;

    // Remove leading slash if present (Bukkit commands don't need it for console)
    const cmd = command.trim().startsWith("/") ? command.trim().substring(1) : command.trim();
    executeMutation.mutate(cmd);
    setCommandHistory(prev => [...prev, command.trim()]);
    setHistoryIndex(-1);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex < commandHistory.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setCommand(commandHistory[commandHistory.length - 1 - newIndex] || "");
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setCommand(commandHistory[commandHistory.length - 1 - newIndex] || "");
      } else {
        setHistoryIndex(-1);
        setCommand("");
      }
    }
  };

  const handleClear = () => {
    clearMutation.mutate();
  };

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up h-full flex flex-col" style={{ animationDelay: '0.2s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-success/20">
          <Terminal className="w-5 h-5 text-success" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Console</h2>
        <div className="ml-auto flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={handleClear} className="text-xs h-7" disabled={clearMutation.isPending}>
            Clear
          </Button>
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-full bg-destructive/80" />
            <div className="w-3 h-3 rounded-full bg-warning/80" />
            <div className="w-3 h-3 rounded-full bg-success/80" />
          </div>
        </div>
      </div>

      <div 
        ref={scrollRef}
        className="flex-1 bg-background/50 rounded-lg p-4 overflow-y-auto border border-border/30 min-h-[350px]"
        onClick={() => inputRef.current?.focus()}
      >
        {isLoading && lines.length === 0 ? (
          <div className="text-muted-foreground text-sm">Loading console...</div>
        ) : (
          <div className="space-y-1">
            {lines.map((line, index) => (
              <div 
                key={index} 
                className="console-text flex items-start gap-2 animate-fade-in"
              >
                <span className="text-muted-foreground shrink-0">[{line.time}]</span>
                <ChevronRight className={`w-3 h-3 mt-1 shrink-0 ${line.type === 'command' ? 'text-accent' : 'text-primary'}`} />
                <span className={getTypeColor(line.type)}>{line.message}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex items-center gap-2 bg-secondary/50 border border-border/30 rounded-lg px-3 py-2">
        <ChevronRight className="w-4 h-4 text-accent shrink-0" />
        <input
          ref={inputRef}
          type="text"
          value={command}
          onChange={(e) => setCommand(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Enter command..."
          className="flex-1 bg-transparent border-none outline-none font-mono text-sm text-foreground placeholder:text-muted-foreground"
          disabled={executeMutation.isPending}
        />
        <Button type="submit" size="sm" variant="ghost" className="h-7 px-3" disabled={executeMutation.isPending}>
          Run
        </Button>
      </form>

      <p className="mt-2 text-[10px] text-muted-foreground text-center">
        ↑↓ для истории команд • Enter для выполнения
      </p>
    </div>
  );
};

export default ConsoleOutput;
