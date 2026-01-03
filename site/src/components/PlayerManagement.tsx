import { useState } from "react";
import { 
  User, Heart, Utensils, Award, Gamepad2, MapPin, 
  Sparkles, Zap, Shield, X, Save 
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  getPlayerInfo, teleportPlayer, setPlayerHealth, setPlayerFood, 
  setPlayerLevel, setPlayerGameMode, executeCommand 
} from "@/lib/api";
import { toast } from "@/hooks/use-toast";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./ui/tabs";
import { Label } from "./ui/label";

interface PlayerManagementProps {
  playerName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PlayerManagement = ({ playerName, open, onOpenChange }: PlayerManagementProps) => {
  const queryClient = useQueryClient();
  const [health, setHealth] = useState(20);
  const [food, setFood] = useState(20);
  const [level, setLevel] = useState(0);
  const [gameMode, setGameMode] = useState("survival");
  const [teleportTarget, setTeleportTarget] = useState("");
  const [teleportCoords, setTeleportCoords] = useState({ x: "", y: "", z: "" });

  const { data: playerInfo, isLoading } = useQuery({
    queryKey: ['playerInfo', playerName],
    queryFn: () => getPlayerInfo(playerName),
    enabled: open && !!playerName,
    refetchInterval: 3000,
    onSuccess: (data) => {
      if (data) {
        setHealth(Math.round(data.health || 20));
        setFood(data.foodLevel || 20);
        setLevel(data.level || 0);
        setGameMode(data.gameMode || "survival");
      }
    },
  });

  const healthMutation = useMutation({
    mutationFn: (health: number) => setPlayerHealth(playerName, health),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Health Updated",
        description: `Health set to ${health}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update health",
        variant: "destructive",
      });
    },
  });

  const foodMutation = useMutation({
    mutationFn: (foodLevel: number) => setPlayerFood(playerName, foodLevel),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Food Updated",
        description: `Food level set to ${foodLevel}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update food",
        variant: "destructive",
      });
    },
  });

  const levelMutation = useMutation({
    mutationFn: (level: number) => setPlayerLevel(playerName, level),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Level Updated",
        description: `Level set to ${level}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update level",
        variant: "destructive",
      });
    },
  });

  const gameModeMutation = useMutation({
    mutationFn: (gameMode: string) => setPlayerGameMode(playerName, gameMode),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Game Mode Updated",
        description: `Game mode set to ${gameMode}`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update game mode",
        variant: "destructive",
      });
    },
  });

  const teleportMutation = useMutation({
    mutationFn: (target?: string, coords?: { x: number; y: number; z: number }) => 
      teleportPlayer(playerName, target, coords),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Player Teleported",
        description: "Player has been teleported",
      });
      setTeleportTarget("");
      setTeleportCoords({ x: "", y: "", z: "" });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to teleport player",
        variant: "destructive",
      });
    },
  });

  const quickActionMutation = useMutation({
    mutationFn: (command: string) => executeCommand(command),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInfo', playerName] });
      toast({
        title: "Action Executed",
        description: "Action has been executed",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to execute action",
        variant: "destructive",
      });
    },
  });

  const handleHeal = () => {
    if (playerInfo) {
      healthMutation.mutate(Math.round(playerInfo.maxHealth || 20));
      foodMutation.mutate(20);
    }
  };

  const handleTeleport = () => {
    if (teleportTarget) {
      teleportMutation.mutate(teleportTarget);
    } else if (teleportCoords.x && teleportCoords.y && teleportCoords.z) {
      teleportMutation.mutate(undefined, {
        x: parseFloat(teleportCoords.x),
        y: parseFloat(teleportCoords.y),
        z: parseFloat(teleportCoords.z),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Управление игроком: {playerName}
          </DialogTitle>
          <DialogDescription>
            Управление параметрами и действиями игрока
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Загрузка информации...</div>
        ) : playerInfo ? (
          <Tabs defaultValue="stats" className="w-full">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="stats">Статистика</TabsTrigger>
              <TabsTrigger value="actions">Действия</TabsTrigger>
              <TabsTrigger value="teleport">Телепорт</TabsTrigger>
              <TabsTrigger value="quick">Быстрые</TabsTrigger>
              <TabsTrigger value="inventory">Инвентарь</TabsTrigger>
            </TabsList>

            <TabsContent value="stats" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                {/* Health */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-destructive" />
                    Здоровье
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      max={playerInfo.maxHealth || 20}
                      value={health}
                      onChange={(e) => setHealth(Math.max(0, Math.min(playerInfo.maxHealth || 20, parseInt(e.target.value) || 0)))}
                    />
                    <Button
                      onClick={() => healthMutation.mutate(health)}
                      disabled={healthMutation.isPending}
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Макс: {Math.round(playerInfo.maxHealth || 20)}
                  </div>
                </div>

                {/* Food */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Utensils className="w-4 h-4 text-warning" />
                    Голод
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="20"
                      value={food}
                      onChange={(e) => setFood(Math.max(0, Math.min(20, parseInt(e.target.value) || 0)))}
                    />
                    <Button
                      onClick={() => foodMutation.mutate(food)}
                      disabled={foodMutation.isPending}
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Level */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Award className="w-4 h-4 text-success" />
                    Уровень
                  </Label>
                  <div className="flex gap-2">
                    <Input
                      type="number"
                      min="0"
                      max="1000"
                      value={level}
                      onChange={(e) => setLevel(Math.max(0, Math.min(1000, parseInt(e.target.value) || 0)))}
                    />
                    <Button
                      onClick={() => levelMutation.mutate(level)}
                      disabled={levelMutation.isPending}
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                {/* Game Mode */}
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Gamepad2 className="w-4 h-4 text-primary" />
                    Режим игры
                  </Label>
                  <div className="flex gap-2">
                    <Select value={gameMode} onValueChange={setGameMode}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="survival">Survival</SelectItem>
                        <SelectItem value="creative">Creative</SelectItem>
                        <SelectItem value="adventure">Adventure</SelectItem>
                        <SelectItem value="spectator">Spectator</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={() => gameModeMutation.mutate(gameMode)}
                      disabled={gameModeMutation.isPending}
                    >
                      <Save className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </div>

              {/* Quick Heal */}
              <Button
                onClick={handleHeal}
                className="w-full"
                variant="outline"
                disabled={healthMutation.isPending || foodMutation.isPending}
              >
                <Sparkles className="w-4 h-4 mr-2" />
                Полностью исцелить
              </Button>

              {/* Location Info */}
              {playerInfo.location && (
                <div className="p-4 rounded-lg bg-secondary/50 border border-border/30">
                  <Label className="flex items-center gap-2 mb-2">
                    <MapPin className="w-4 h-4" />
                    Местоположение
                  </Label>
                  <div className="text-sm text-muted-foreground">
                    Мир: {playerInfo.location.world}<br />
                    X: {playerInfo.location.x} Y: {playerInfo.location.y} Z: {playerInfo.location.z}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="teleport" className="space-y-4">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label>Телепортировать к игроку</Label>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Имя игрока"
                      value={teleportTarget}
                      onChange={(e) => setTeleportTarget(e.target.value)}
                    />
                    <Button
                      onClick={() => teleportMutation.mutate(teleportTarget)}
                      disabled={teleportMutation.isPending || !teleportTarget}
                    >
                      Телепорт
                    </Button>
                  </div>
                </div>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground">или</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Телепортировать по координатам</Label>
                  <div className="grid grid-cols-4 gap-2">
                    <Input
                      placeholder="X"
                      value={teleportCoords.x}
                      onChange={(e) => setTeleportCoords({ ...teleportCoords, x: e.target.value })}
                    />
                    <Input
                      placeholder="Y"
                      value={teleportCoords.y}
                      onChange={(e) => setTeleportCoords({ ...teleportCoords, y: e.target.value })}
                    />
                    <Input
                      placeholder="Z"
                      value={teleportCoords.z}
                      onChange={(e) => setTeleportCoords({ ...teleportCoords, z: e.target.value })}
                    />
                    <Button
                      onClick={handleTeleport}
                      disabled={teleportMutation.isPending || !teleportCoords.x || !teleportCoords.y || !teleportCoords.z}
                    >
                      Телепорт
                    </Button>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="quick" className="space-y-2">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  onClick={() => quickActionMutation.mutate(`effect give ${playerName} minecraft:speed 30 1`)}
                  disabled={quickActionMutation.isPending}
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Скорость
                </Button>
                <Button
                  variant="outline"
                  onClick={() => quickActionMutation.mutate(`effect give ${playerName} minecraft:strength 30 1`)}
                  disabled={quickActionMutation.isPending}
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Сила
                </Button>
                <Button
                  variant="outline"
                  onClick={() => quickActionMutation.mutate(`effect give ${playerName} minecraft:regeneration 30 1`)}
                  disabled={quickActionMutation.isPending}
                >
                  <Heart className="w-4 h-4 mr-2" />
                  Регенерация
                </Button>
                <Button
                  variant="outline"
                  onClick={() => quickActionMutation.mutate(`effect clear ${playerName}`)}
                  disabled={quickActionMutation.isPending}
                >
                  <X className="w-4 h-4 mr-2" />
                  Убрать эффекты
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="actions" className="space-y-2">
              <div className="text-sm text-muted-foreground mb-4">
                Дополнительные действия для игрока
              </div>
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => quickActionMutation.mutate(`fly ${playerName}`)}
                  disabled={quickActionMutation.isPending}
                >
                  Включить/выключить полет
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => quickActionMutation.mutate(`god ${playerName}`)}
                  disabled={quickActionMutation.isPending}
                >
                  Включить/выключить бессмертие
                </Button>
                <Button
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => quickActionMutation.mutate(`vanish ${playerName}`)}
                  disabled={quickActionMutation.isPending}
                >
                  Включить/выключить невидимость
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="inventory" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <Label className="flex items-center gap-2">
                  <Package className="w-4 h-4" />
                  Управление инвентарем
                </Label>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    // Open inventory in separate dialog
                    const inventoryDialog = document.createElement('div');
                    // This will be handled by parent component
                  }}
                >
                  Открыть в отдельном окне
                </Button>
              </div>
              <div className="text-sm text-muted-foreground">
                Используйте меню действий игрока для открытия полного редактора инвентаря
              </div>
            </TabsContent>
          </Tabs>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

export default PlayerManagement;

