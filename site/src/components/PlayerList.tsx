import { Users, Shield, Crown, Sword } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { getPlayers } from "@/lib/api";

const getRoleIcon = (role: string) => {
  switch (role) {
    case "admin":
      return <Crown className="w-3 h-3 text-warning" />;
    case "moderator":
      return <Shield className="w-3 h-3 text-accent" />;
    default:
      return <Sword className="w-3 h-3 text-muted-foreground" />;
  }
};

const getRoleBadgeClass = (role: string) => {
  switch (role) {
    case "admin":
      return "bg-warning/20 text-warning border-warning/30";
    case "moderator":
      return "bg-accent/20 text-accent border-accent/30";
    default:
      return "bg-secondary text-muted-foreground border-border/30";
  }
};

const PlayerList = () => {
  const { data, isLoading } = useQuery({
    queryKey: ['players'],
    queryFn: getPlayers,
    refetchInterval: 3000, // Update every 3 seconds
  });

  const players = data?.players || [];

  return (
    <div className="glass-panel p-6 glow-border animate-slide-up" style={{ animationDelay: '0.3s' }}>
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 rounded-lg bg-primary/20">
          <Users className="w-5 h-5 text-primary" />
        </div>
        <h2 className="text-lg font-semibold text-foreground">Player List</h2>
        <span className="ml-auto text-sm text-muted-foreground">
          {isLoading ? "..." : `${players.length} online`}
        </span>
      </div>

      {isLoading ? (
        <div className="text-center py-8 text-muted-foreground text-sm">Loading players...</div>
      ) : players.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground text-sm">No players online</div>
      ) : (
        <div className="space-y-2 max-h-[320px] overflow-y-auto pr-2">
          {players.map((player: any, index: number) => (
            <div
              key={player.uuid || player.name}
              className="flex items-center gap-3 p-3 rounded-lg bg-secondary/30 border border-border/20 hover:bg-secondary/50 hover:border-primary/30 transition-all duration-300 animate-fade-in"
              style={{ animationDelay: `${index * 0.05}s` }}
            >
              <div className="relative">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center border border-border/30">
                  <span className="text-sm font-bold text-foreground">
                    {player.name.slice(0, 2).toUpperCase()}
                  </span>
                </div>
                <div className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-success border-2 border-card" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-foreground truncate">{player.name}</span>
                  <span className={`text-[10px] px-1.5 py-0.5 rounded border flex items-center gap-1 ${getRoleBadgeClass(player.role || 'player')}`}>
                    {getRoleIcon(player.role || 'player')}
                    {player.role || 'player'}
                  </span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xs text-muted-foreground">Lvl {player.level || 0}</span>
                  <div className="flex items-center gap-1">
                    <span className="text-xs text-destructive">❤</span>
                    <span className="text-xs text-muted-foreground">{player.health || 0}/20</span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PlayerList;
