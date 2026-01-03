import { useState, useEffect } from "react";
import { Package, X, Plus, Minus } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { getPlayerInventory, updatePlayerInventorySlot, movePlayerInventoryItem } from "@/lib/api";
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

interface PlayerInventoryProps {
  playerName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const INVENTORY_SLOTS = 36; // 0-35 main inventory
const ARMOR_SLOTS = [36, 37, 38, 39]; // boots, leggings, chestplate, helmet
const OFF_HAND_SLOT = 40;

const COMMON_ITEMS = [
  "diamond_sword", "iron_sword", "wooden_sword", "stone_sword",
  "diamond_pickaxe", "iron_pickaxe", "wooden_pickaxe", "stone_pickaxe",
  "diamond_axe", "iron_axe", "wooden_axe", "stone_axe",
  "diamond_shovel", "iron_shovel", "wooden_shovel", "stone_shovel",
  "diamond_helmet", "iron_helmet", "leather_helmet", "chainmail_helmet",
  "diamond_chestplate", "iron_chestplate", "leather_chestplate", "chainmail_chestplate",
  "diamond_leggings", "iron_leggings", "leather_leggings", "chainmail_leggings",
  "diamond_boots", "iron_boots", "leather_boots", "chainmail_boots",
  "diamond", "iron_ingot", "gold_ingot", "coal", "wood", "stone",
  "bread", "cooked_beef", "apple", "golden_apple",
  "bow", "arrow", "shield", "torch", "bucket", "water_bucket", "lava_bucket",
];

const getSlotLabel = (slot: number): string => {
  if (slot >= 0 && slot < 9) return `Hotbar ${slot + 1}`;
  if (slot >= 9 && slot < 36) return `Slot ${slot + 1}`;
  if (slot === 36) return "Boots";
  if (slot === 37) return "Leggings";
  if (slot === 38) return "Chestplate";
  if (slot === 39) return "Helmet";
  if (slot === 40) return "Off Hand";
  return `Slot ${slot}`;
};

const PlayerInventory = ({ playerName, open, onOpenChange }: PlayerInventoryProps) => {
  const queryClient = useQueryClient();
  const [editingSlot, setEditingSlot] = useState<number | null>(null);
  const [editMaterial, setEditMaterial] = useState("");
  const [editAmount, setEditAmount] = useState(1);
  const [draggedSlot, setDraggedSlot] = useState<number | null>(null);
  const [dragOverSlot, setDragOverSlot] = useState<number | null>(null);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ['playerInventory', playerName],
    queryFn: () => getPlayerInventory(playerName),
    enabled: open && !!playerName,
    refetchInterval: 2000, // Update every 2 seconds
  });

  const updateMutation = useMutation({
    mutationFn: ({ slot, material, amount }: { slot: number; material?: string; amount: number }) =>
      updatePlayerInventorySlot(playerName, slot, material, amount),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInventory', playerName] });
      toast({
        title: "Inventory Updated",
        description: "Item slot has been updated",
      });
      setEditingSlot(null);
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update inventory",
        variant: "destructive",
      });
    },
  });

  const moveMutation = useMutation({
    mutationFn: ({ fromSlot, toSlot }: { fromSlot: number; toSlot: number }) =>
      movePlayerInventoryItem(playerName, fromSlot, toSlot),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['playerInventory', playerName] });
      refetch();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to move item",
        variant: "destructive",
      });
    },
  });

  const items = data?.items || [];
  const itemsBySlot = new Map(items.map((item: any) => [item.slot, item]));

  const handleSlotClick = (slot: number) => {
    const existingItem = itemsBySlot.get(slot);
    if (existingItem) {
      setEditMaterial(existingItem.material);
      setEditAmount(existingItem.amount);
    } else {
      setEditMaterial("");
      setEditAmount(1);
    }
    setEditingSlot(slot);
  };

  const handleSave = () => {
    if (editingSlot !== null) {
      updateMutation.mutate({
        slot: editingSlot,
        material: editMaterial || undefined,
        amount: editAmount,
      });
    }
  };

  const handleClear = () => {
    if (editingSlot !== null) {
      updateMutation.mutate({
        slot: editingSlot,
        material: undefined,
        amount: 0,
      });
    }
  };

  const handleDragStart = (e: React.DragEvent, slot: number) => {
    const item = itemsBySlot.get(slot);
    if (item) {
      setDraggedSlot(slot);
      e.dataTransfer.effectAllowed = "move";
      e.dataTransfer.setData("text/plain", slot.toString());
    }
  };

  const handleDragOver = (e: React.DragEvent, slot: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverSlot(slot);
  };

  const handleDragLeave = () => {
    setDragOverSlot(null);
  };

  const handleDrop = (e: React.DragEvent, toSlot: number) => {
    e.preventDefault();
    setDragOverSlot(null);
    
    if (draggedSlot !== null && draggedSlot !== toSlot) {
      moveMutation.mutate({
        fromSlot: draggedSlot,
        toSlot: toSlot,
      });
    }
    
    setDraggedSlot(null);
  };

  const handleDragEnd = () => {
    setDraggedSlot(null);
    setDragOverSlot(null);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Инвентарь игрока: {playerName}
          </DialogTitle>
          <DialogDescription>
            Перетащите предметы для перемещения или нажмите на слот для редактирования. Обновляется каждые 2 секунды.
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="text-center py-8 text-muted-foreground">Загрузка инвентаря...</div>
        ) : (
          <div className="space-y-6">
            {/* Armor Slots */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Броня</h3>
              <div className="grid grid-cols-4 gap-2">
                {ARMOR_SLOTS.map((slot) => {
                  const item = itemsBySlot.get(slot);
                  const isEditing = editingSlot === slot;
                  return (
                    <div key={slot}>
                      <div className="text-xs text-muted-foreground mb-1">{getSlotLabel(slot)}</div>
                      <button
                        onClick={() => handleSlotClick(slot)}
                        className={`w-full h-16 rounded-lg border-2 transition-all ${
                          isEditing
                            ? "border-primary bg-primary/10"
                            : item
                            ? "border-border bg-secondary/50 hover:border-primary/50"
                            : "border-dashed border-border/50 bg-background/50 hover:border-border"
                        }`}
                      >
                        {item ? (
                          <div className="p-2">
                            <div className="text-xs font-medium truncate">{item.displayName}</div>
                            <div className="text-xs text-muted-foreground">x{item.amount}</div>
                          </div>
                        ) : (
                          <div className="text-xs text-muted-foreground">Пусто</div>
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Inventory Grid */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Инвентарь</h3>
              <div className="grid grid-cols-9 gap-1">
                {Array.from({ length: INVENTORY_SLOTS }, (_, i) => {
                  const item = itemsBySlot.get(i);
                  const isEditing = editingSlot === i;
                  const isHotbar = i < 9;
                  return (
                    <button
                      key={i}
                      draggable={!!item}
                      onDragStart={(e) => handleDragStart(e, i)}
                      onDragOver={(e) => handleDragOver(e, i)}
                      onDragLeave={handleDragLeave}
                      onDrop={(e) => handleDrop(e, i)}
                      onDragEnd={handleDragEnd}
                      onClick={() => handleSlotClick(i)}
                      className={`h-12 rounded border-2 transition-all ${
                        isEditing
                          ? "border-primary bg-primary/10"
                          : draggedSlot === i
                          ? "opacity-50 border-dashed border-primary"
                          : dragOverSlot === i
                          ? "border-primary bg-primary/20 scale-105"
                          : item
                          ? "border-border bg-secondary/50 hover:border-primary/50 cursor-move"
                          : "border-dashed border-border/50 bg-background/50 hover:border-border"
                      } ${isHotbar ? "ring-1 ring-accent/30" : ""}`}
                      title={getSlotLabel(i)}
                    >
                      {item ? (
                        <div className="p-1">
                          <div className="text-[10px] font-medium truncate">{item.displayName}</div>
                          <div className="text-[10px] text-muted-foreground">x{item.amount}</div>
                        </div>
                      ) : (
                        <div className="text-[10px] text-muted-foreground opacity-50">{i + 1}</div>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Off Hand */}
            <div>
              <h3 className="text-sm font-semibold mb-2 text-muted-foreground">Вторая рука</h3>
              <div className="w-32">
                <div className="text-xs text-muted-foreground mb-1">{getSlotLabel(OFF_HAND_SLOT)}</div>
                <button
                  draggable={!!itemsBySlot.get(OFF_HAND_SLOT)}
                  onDragStart={(e) => handleDragStart(e, OFF_HAND_SLOT)}
                  onDragOver={(e) => handleDragOver(e, OFF_HAND_SLOT)}
                  onDragLeave={handleDragLeave}
                  onDrop={(e) => handleDrop(e, OFF_HAND_SLOT)}
                  onDragEnd={handleDragEnd}
                  onClick={() => handleSlotClick(OFF_HAND_SLOT)}
                  className={`w-full h-16 rounded-lg border-2 transition-all ${
                    editingSlot === OFF_HAND_SLOT
                      ? "border-primary bg-primary/10"
                      : draggedSlot === OFF_HAND_SLOT
                      ? "opacity-50 border-dashed border-primary"
                      : dragOverSlot === OFF_HAND_SLOT
                      ? "border-primary bg-primary/20 scale-105"
                      : itemsBySlot.get(OFF_HAND_SLOT)
                      ? "border-border bg-secondary/50 hover:border-primary/50 cursor-move"
                      : "border-dashed border-border/50 bg-background/50 hover:border-border"
                  }`}
                >
                  {itemsBySlot.get(OFF_HAND_SLOT) ? (
                    <div className="p-2">
                      <div className="text-xs font-medium truncate">
                        {itemsBySlot.get(OFF_HAND_SLOT).displayName}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        x{itemsBySlot.get(OFF_HAND_SLOT).amount}
                      </div>
                    </div>
                  ) : (
                    <div className="text-xs text-muted-foreground">Пусто</div>
                  )}
                </button>
              </div>
            </div>

            {/* Edit Panel */}
            {editingSlot !== null && (
              <div className="border-t pt-4 space-y-4">
                <h3 className="text-sm font-semibold">
                  Редактирование: {getSlotLabel(editingSlot)}
                </h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Предмет</label>
                    <Select value={editMaterial || "none"} onValueChange={(value) => setEditMaterial(value === "none" ? "" : value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Выберите предмет" />
                      </SelectTrigger>
                      <SelectContent className="max-h-[200px]">
                        <SelectItem value="none">Очистить слот</SelectItem>
                        {COMMON_ITEMS.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item.replace(/_/g, " ")}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <label className="text-xs text-muted-foreground mb-1 block">Количество</label>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setEditAmount(Math.max(1, editAmount - 1))}
                      >
                        <Minus className="w-4 h-4" />
                      </Button>
                      <Input
                        type="number"
                        min="1"
                        max="64"
                        value={editAmount}
                        onChange={(e) => setEditAmount(Math.max(1, Math.min(64, parseInt(e.target.value) || 1)))}
                        className="text-center"
                      />
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setEditAmount(Math.min(64, editAmount + 1))}
                      >
                        <Plus className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button onClick={handleSave} disabled={updateMutation.isPending}>
                    Сохранить
                  </Button>
                  <Button variant="outline" onClick={handleClear} disabled={updateMutation.isPending}>
                    <X className="w-4 h-4 mr-2" />
                    Очистить
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setEditingSlot(null)}
                    disabled={updateMutation.isPending}
                  >
                    Отмена
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default PlayerInventory;

