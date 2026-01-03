import { useState } from "react";
import { MessageCircle, Send } from "lucide-react";
import { Button } from "./ui/button";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getChatMessages, sendChatMessage } from "@/lib/api";
import { toast } from "@/hooks/use-toast";

const getPlayerColor = (name: string) => {
  const colors = [
    "text-primary",
    "text-accent",
    "text-success",
    "text-warning",
  ];
  const index = name.length % colors.length;
  return colors[index];
};

const ServerChat = () => {
  const [message, setMessage] = useState("");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['chat'],
    queryFn: getChatMessages,
    refetchInterval: 1000, // Update every second
  });

  const sendMutation = useMutation({
    mutationFn: sendChatMessage,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['chat'] });
      setMessage("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const messages = data?.messages || [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    sendMutation.mutate(message);
  };

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up flex flex-col" style={{ animationDelay: '0.4s' }}>
      <div className="flex items-center gap-3 mb-4">
        <div className="p-2 rounded-lg bg-success/20">
          <MessageCircle className="w-5 h-5 text-success" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Server Chat</h2>
        <div className="ml-auto flex items-center gap-1.5">
          <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
          <span className="text-xs text-muted-foreground">Live</span>
        </div>
      </div>

      <div className="bg-background/50 rounded-lg p-4 overflow-y-auto border border-border/30 h-[320px] max-h-[320px] space-y-3">
        {isLoading && messages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">Loading chat...</div>
        ) : messages.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">No messages yet</div>
        ) : (
          messages.map((msg: any, index: number) => (
            <div
              key={index}
              className="animate-fade-in"
            >
              <div className="flex items-baseline gap-2">
                <span className="text-xs text-muted-foreground">[{msg.time}]</span>
                <span className={`font-medium text-sm ${getPlayerColor(msg.player)}`}>
                  {msg.player}:
                </span>
                <span className="text-sm text-foreground/90">{msg.message}</span>
              </div>
            </div>
          ))
        )}
      </div>

      <form onSubmit={handleSubmit} className="mt-4 flex gap-2">
        <input
          type="text"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Send a message..."
          className="flex-1 bg-secondary/50 border border-border/30 rounded-lg px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary/50 transition-colors"
          disabled={sendMutation.isPending}
        />
        <Button size="icon" type="submit" disabled={sendMutation.isPending}>
          <Send className="w-4 h-4" />
        </Button>
      </form>
    </div>
  );
};

export default ServerChat;
