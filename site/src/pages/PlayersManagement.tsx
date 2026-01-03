import Header from "@/components/Header";
import PluginStatus from "@/components/PluginStatus";
import PlayerInventory from "@/components/PlayerInventory";
import PlayerManagement from "@/components/PlayerManagement";
import { Users, Shield, Crown, Sword, UserX, Ban, MessageSquare, MoreVertical, Search, Package } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getPlayers, kickPlayer, executeCommand } from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const getRoleIcon = (role: string) => {
  switch (role) {
    case "admin":
      return <Crown className="w-4 h-4 text-warning" />;
    case "moderator":
      return <Shield className="w-4 h-4 text-accent" />;
    default:
      return <Sword className="w-4 h-4 text-muted-foreground" />;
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

const PlayersManagement = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [kickDialogOpen, setKickDialogOpen] = useState(false);
  const [inventoryDialogOpen, setInventoryDialogOpen] = useState(false);
  const [managementDialogOpen, setManagementDialogOpen] = useState(false);
  const [selectedPlayer, setSelectedPlayer] = useState<any>(null);
  const [kickReason, setKickReason] = useState("Kicked by admin");
  const queryClient = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['players'],
    queryFn: getPlayers,
    refetchInterval: 3000,
  });

  const kickMutation = useMutation({
    mutationFn: ({ name, reason }: { name: string; reason: string }) => kickPlayer(name, reason),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Player Kicked",
        description: `${selectedPlayer?.name} has been kicked from the server`,
      });
      setKickDialogOpen(false);
      setSelectedPlayer(null);
      setKickReason("Kicked by admin");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to kick player",
        variant: "destructive",
      });
    },
  });

  const banMutation = useMutation({
    mutationFn: (name: string) => executeCommand(`ban ${name} Banned by admin`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['players'] });
      toast({
        title: "Player Banned",
        description: `${selectedPlayer?.name} has been banned`,
      });
      setSelectedPlayer(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to ban player",
        variant: "destructive",
      });
    },
  });

  const messageMutation = useMutation({
    mutationFn: ({ name, message }: { name: string; message: string }) => 
      executeCommand(`msg ${name} ${message}`),
    onSuccess: () => {
      toast({
        title: "Message Sent",
        description: `Message sent to ${selectedPlayer?.name}`,
      });
      setSelectedPlayer(null);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to send message",
        variant: "destructive",
      });
    },
  });

  const players = data?.players || [];
  
  const filteredPlayers = players.filter((player: any) =>
    player.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleKick = (player: any) => {
    setSelectedPlayer(player);
    setKickDialogOpen(true);
  };

  const handleBan = (player: any) => {
    setSelectedPlayer(player);
    if (confirm(`Are you sure you want to ban ${player.name}?`)) {
      banMutation.mutate(player.name);
    }
  };

  const handleMessage = (player: any) => {
    const message = prompt(`Send message to ${player.name}:`);
    if (message && message.trim()) {
      setSelectedPlayer(player);
      messageMutation.mutate({ name: player.name, message: message.trim() });
    }
  };

  const handleOpenInventory = (player: any) => {
    setSelectedPlayer(player);
    setInventoryDialogOpen(true);
  };

  const handleOpenManagement = (player: any) => {
    setSelectedPlayer(player);
    setManagementDialogOpen(true);
  };

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[500px] h-[500px] rounded-full bg-primary/10 blur-[100px] animate-float" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] rounded-full bg-accent/10 blur-[120px] animate-float" style={{ animationDelay: '-3s' }} />
        <div className="absolute top-[40%] right-[20%] w-[300px] h-[300px] rounded-full bg-primary/5 blur-[80px] animate-float" style={{ animationDelay: '-1.5s' }} />
      </div>

      {/* Main content */}
      <div className="relative z-10">
        <Header />
        
        <main className="container mx-auto px-4 py-6 max-w-7xl">
          {/* Plugin Status */}
          <PluginStatus />
          
          {/* Page Header */}
          <div className="mb-6">
            <div className="glass-panel p-6 glow-border animate-slide-up">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-3 rounded-lg bg-primary/20">
                  <Users className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground">Управление игроками</h1>
                  <p className="text-sm text-muted-foreground">
                    {isLoading ? "Загрузка..." : `${players.length} игроков онлайн`}
                  </p>
                </div>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Поиск игроков..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
          </div>

          {/* Players Grid */}
          {isLoading ? (
            <div className="glass-panel p-12 text-center">
              <div className="text-muted-foreground">Загрузка игроков...</div>
            </div>
          ) : filteredPlayers.length === 0 ? (
            <div className="glass-panel p-12 text-center">
              <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <div className="text-muted-foreground">
                {searchQuery ? "Игроки не найдены" : "Нет игроков онлайн"}
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPlayers.map((player: any, index: number) => (
                <div
                  key={player.uuid || player.name}
                  className="glass-panel p-5 glow-border animate-slide-up hover:border-primary/50 transition-all duration-300 cursor-pointer"
                  style={{ animationDelay: `${index * 0.05}s` }}
                  onClick={() => handleOpenManagement(player)}
                >
                  <div className="flex items-start gap-4 mb-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-primary/30 to-accent/30 flex items-center justify-center border-2 border-border/30">
                        <span className="text-xl font-bold text-foreground">
                          {player.name.slice(0, 2).toUpperCase()}
                        </span>
                      </div>
                      <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-success border-2 border-card" />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="font-semibold text-foreground truncate">{player.name}</span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full border flex items-center gap-1 ${getRoleBadgeClass(player.role || 'player')}`}>
                          {getRoleIcon(player.role || 'player')}
                          {player.role || 'player'}
                        </span>
                      </div>
                      
                      <div className="space-y-1">
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span>Lvl {player.level || 0}</span>
                          <div className="flex items-center gap-1">
                            <span className="text-destructive">❤</span>
                            <span>{player.health || 0}/20</span>
                          </div>
                          <span className="capitalize">{player.gameMode || 'survival'}</span>
                        </div>
                      </div>
                    </div>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8">
                          <MoreVertical className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handleOpenManagement(player)}>
                          <User className="w-4 h-4 mr-2" />
                          Управление игроком
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleOpenInventory(player)}>
                          <Package className="w-4 h-4 mr-2" />
                          Просмотреть инвентарь
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleMessage(player)}>
                          <MessageSquare className="w-4 h-4 mr-2" />
                          Отправить сообщение
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => handleKick(player)}
                          className="text-destructive focus:text-destructive"
                        >
                          <UserX className="w-4 h-4 mr-2" />
                          Кикнуть
                        </DropdownMenuItem>
                        <DropdownMenuItem 
                          onClick={() => handleBan(player)}
                          className="text-destructive focus:text-destructive"
                        >
                          <Ban className="w-4 h-4 mr-2" />
                          Забанить
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          )}
        </main>
      </div>

      {/* Management Dialog */}
      {selectedPlayer && (
        <PlayerManagement
          playerName={selectedPlayer.name}
          open={managementDialogOpen}
          onOpenChange={setManagementDialogOpen}
        />
      )}

      {/* Inventory Dialog */}
      {selectedPlayer && (
        <PlayerInventory
          playerName={selectedPlayer.name}
          open={inventoryDialogOpen}
          onOpenChange={setInventoryDialogOpen}
        />
      )}

      {/* Kick Dialog */}
      <Dialog open={kickDialogOpen} onOpenChange={setKickDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Кикнуть игрока</DialogTitle>
            <DialogDescription>
              Вы собираетесь кикнуть {selectedPlayer?.name}. Укажите причину:
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Input
              value={kickReason}
              onChange={(e) => setKickReason(e.target.value)}
              placeholder="Причина кика..."
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setKickDialogOpen(false)}>
              Отмена
            </Button>
            <Button
              variant="destructive"
              onClick={() => {
                if (selectedPlayer) {
                  kickMutation.mutate({ name: selectedPlayer.name, reason: kickReason });
                }
              }}
              disabled={kickMutation.isPending}
            >
              {kickMutation.isPending ? "Кик..." : "Кикнуть"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default PlayersManagement;

