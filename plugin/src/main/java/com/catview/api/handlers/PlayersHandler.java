package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import net.kyori.adventure.text.Component;
import org.bukkit.Bukkit;
import org.bukkit.Material;
import org.bukkit.entity.Player;
import org.bukkit.inventory.ItemStack;
import org.bukkit.inventory.meta.ItemMeta;
import org.bukkit.scheduler.BukkitRunnable;
import spark.Spark;

import java.util.*;

public class PlayersHandler {
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        Spark.get("/api/players", (request, response) -> {
            List<Map<String, Object>> players = new ArrayList<>();
            
            for (Player player : Bukkit.getOnlinePlayers()) {
                Map<String, Object> playerData = new HashMap<>();
                playerData.put("name", player.getName());
                playerData.put("uuid", player.getUniqueId().toString());
                playerData.put("health", Math.round(player.getHealth()));
                playerData.put("level", player.getLevel());
                playerData.put("gameMode", player.getGameMode().name().toLowerCase());
                
                // Determine role (simplified - check if op or has permission)
                String role = "player";
                if (player.isOp()) {
                    role = "admin";
                } else if (player.hasPermission("catview.moderator")) {
                    role = "moderator";
                }
                playerData.put("role", role);
                playerData.put("status", "online");
                
                players.add(playerData);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("players", players);
            result.put("count", players.size());
            
            return gson.toJson(result);
        });
        
        // Get player inventory
        Spark.get("/api/players/:name/inventory", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            Map<String, Object> inventoryData = new HashMap<>();
            List<Map<String, Object>> items = new ArrayList<>();
            
            // Main inventory (0-35)
            ItemStack[] contents = player.getInventory().getContents();
            for (int i = 0; i < contents.length; i++) {
                ItemStack item = contents[i];
                if (item != null && item.getType() != Material.AIR) {
                    Map<String, Object> itemData = new HashMap<>();
                    itemData.put("slot", i);
                    itemData.put("material", item.getType().name().toLowerCase());
                    itemData.put("amount", item.getAmount());
                    String displayName = item.getType().name().toLowerCase();
                    if (item.hasItemMeta()) {
                        ItemMeta meta = item.getItemMeta();
                        if (meta != null && meta.hasDisplayName()) {
                            Component displayNameComponent = meta.displayName();
                            if (displayNameComponent != null) {
                                displayName = displayNameComponent.toString();
                            }
                        }
                    }
                    itemData.put("displayName", displayName);
                    items.add(itemData);
                }
            }
            
            // Armor slots (36-39: boots, leggings, chestplate, helmet)
            ItemStack[] armor = player.getInventory().getArmorContents();
            int[] armorSlots = {36, 37, 38, 39}; // boots, leggings, chestplate, helmet
            for (int i = 0; i < armor.length; i++) {
                ItemStack item = armor[i];
                if (item != null && item.getType() != Material.AIR) {
                    Map<String, Object> itemData = new HashMap<>();
                    itemData.put("slot", armorSlots[i]);
                    itemData.put("material", item.getType().name().toLowerCase());
                    itemData.put("amount", item.getAmount());
                    String displayName = item.getType().name().toLowerCase();
                    if (item.hasItemMeta()) {
                        ItemMeta meta = item.getItemMeta();
                        if (meta != null && meta.hasDisplayName()) {
                            Component displayNameComponent = meta.displayName();
                            if (displayNameComponent != null) {
                                displayName = displayNameComponent.toString();
                            }
                        }
                    }
                    itemData.put("displayName", displayName);
                    items.add(itemData);
                }
            }
            
            // Off hand (40)
            ItemStack offHand = player.getInventory().getItemInOffHand();
            if (offHand != null && offHand.getType() != Material.AIR) {
                Map<String, Object> itemData = new HashMap<>();
                itemData.put("slot", 40);
                itemData.put("material", offHand.getType().name().toLowerCase());
                itemData.put("amount", offHand.getAmount());
                String offHandDisplayName = offHand.getType().name().toLowerCase();
                if (offHand.hasItemMeta()) {
                    ItemMeta meta = offHand.getItemMeta();
                    if (meta != null && meta.hasDisplayName()) {
                        Component displayNameComponent = meta.displayName();
                        if (displayNameComponent != null) {
                            offHandDisplayName = displayNameComponent.toString();
                        }
                    }
                }
                itemData.put("displayName", offHandDisplayName);
                items.add(itemData);
            }
            
            inventoryData.put("items", items);
            inventoryData.put("player", player.getName());
            
            return gson.toJson(inventoryData);
        });
        
        // Update player inventory slot
        Spark.post("/api/players/:name/inventory/:slot", (request, response) -> {
            String playerName = request.params("name");
            int slot = Integer.parseInt(request.params("slot"));
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            String materialName = (String) body.get("material");
            Integer amount = body.get("amount") != null ? ((Double) body.get("amount")).intValue() : 1;
            
            if (materialName == null || materialName.isEmpty()) {
                // Clear slot
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        if (slot >= 0 && slot < 36) {
                            player.getInventory().setItem(slot, null);
                        } else if (slot == 36) {
                            player.getInventory().setBoots(null);
                        } else if (slot == 37) {
                            player.getInventory().setLeggings(null);
                        } else if (slot == 38) {
                            player.getInventory().setChestplate(null);
                        } else if (slot == 39) {
                            player.getInventory().setHelmet(null);
                        } else if (slot == 40) {
                            player.getInventory().setItemInOffHand(null);
                        }
                    }
                }.runTask(apiServer.getPlugin());
                
                return gson.toJson(Map.of("success", true, "message", "Slot cleared"));
            }
            
            try {
                Material material = Material.valueOf(materialName.toUpperCase());
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        ItemStack item = new ItemStack(material, amount);
                        if (slot >= 0 && slot < 36) {
                            player.getInventory().setItem(slot, item);
                        } else if (slot == 36) {
                            player.getInventory().setBoots(item);
                        } else if (slot == 37) {
                            player.getInventory().setLeggings(item);
                        } else if (slot == 38) {
                            player.getInventory().setChestplate(item);
                        } else if (slot == 39) {
                            player.getInventory().setHelmet(item);
                        } else if (slot == 40) {
                            player.getInventory().setItemInOffHand(item);
                        }
                    }
                }.runTask(apiServer.getPlugin());
                
                return gson.toJson(Map.of("success", true, "message", "Item updated"));
            } catch (IllegalArgumentException e) {
                response.status(400);
                return gson.toJson(Map.of("error", "Invalid material: " + materialName));
            }
        });
        
        // Move item between slots
        Spark.post("/api/players/:name/inventory/move", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            Integer fromSlot = ((Double) body.get("fromSlot")).intValue();
            Integer toSlot = ((Double) body.get("toSlot")).intValue();
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    ItemStack fromItem = getItemAtSlot(player, fromSlot);
                    ItemStack toItem = getItemAtSlot(player, toSlot);
                    
                    // Swap items
                    setItemAtSlot(player, fromSlot, toItem);
                    setItemAtSlot(player, toSlot, fromItem);
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "Items moved"));
        });
        
        // Kick player
        Spark.post("/api/players/:name/kick", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String reason = body != null ? body.get("reason") : "Kicked from server";
            
            final String finalReason = reason;
            Bukkit.getScheduler().runTask(apiServer.getPlugin(), () -> {
                player.kick(Component.text(finalReason));
            });
            
            return gson.toJson(Map.of("success", true, "message", "Player kicked"));
        });
        
        // Get detailed player info
        Spark.get("/api/players/:name/info", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            Map<String, Object> playerInfo = new HashMap<>();
            playerInfo.put("name", player.getName());
            playerInfo.put("uuid", player.getUniqueId().toString());
            playerInfo.put("health", Math.round(player.getHealth()));
            playerInfo.put("maxHealth", Math.round(player.getAttribute(org.bukkit.attribute.Attribute.GENERIC_MAX_HEALTH).getValue()));
            playerInfo.put("foodLevel", player.getFoodLevel());
            playerInfo.put("level", player.getLevel());
            playerInfo.put("exp", player.getExp());
            playerInfo.put("gameMode", player.getGameMode().name().toLowerCase());
            playerInfo.put("location", Map.of(
                "world", player.getWorld().getName(),
                "x", Math.round(player.getLocation().getX() * 10) / 10.0,
                "y", Math.round(player.getLocation().getY() * 10) / 10.0,
                "z", Math.round(player.getLocation().getZ() * 10) / 10.0
            ));
            playerInfo.put("isOp", player.isOp());
            playerInfo.put("isOnline", player.isOnline());
            
            return gson.toJson(playerInfo);
        });
        
        // Teleport player
        Spark.post("/api/players/:name/teleport", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            String targetName = (String) body.get("target");
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    if (targetName != null && !targetName.isEmpty()) {
                        Player target = Bukkit.getPlayer(targetName);
                        if (target != null) {
                            player.teleport(target.getLocation());
                        }
                    } else {
                        // Teleport to coordinates
                        Double x = body.get("x") != null ? ((Double) body.get("x")) : null;
                        Double y = body.get("y") != null ? ((Double) body.get("y")) : null;
                        Double z = body.get("z") != null ? ((Double) body.get("z")) : null;
                        if (x != null && y != null && z != null) {
                            player.teleport(new org.bukkit.Location(
                                player.getWorld(), x, y, z
                            ));
                        }
                    }
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "Player teleported"));
        });
        
        // Set player health
        Spark.post("/api/players/:name/health", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            Double health = body.get("health") != null ? ((Double) body.get("health")) : null;
            
            if (health != null) {
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        double maxHealth = player.getAttribute(org.bukkit.attribute.Attribute.GENERIC_MAX_HEALTH).getValue();
                        player.setHealth(Math.min(health, maxHealth));
                    }
                }.runTask(apiServer.getPlugin());
            }
            
            return gson.toJson(Map.of("success", true, "message", "Health updated"));
        });
        
        // Set player food level
        Spark.post("/api/players/:name/food", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            Integer foodLevel = body.get("foodLevel") != null ? ((Double) body.get("foodLevel")).intValue() : null;
            
            if (foodLevel != null) {
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        player.setFoodLevel(Math.min(Math.max(foodLevel, 0), 20));
                    }
                }.runTask(apiServer.getPlugin());
            }
            
            return gson.toJson(Map.of("success", true, "message", "Food level updated"));
        });
        
        // Set player level
        Spark.post("/api/players/:name/level", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, Object> body = gson.fromJson(request.body(), Map.class);
            Integer level = body.get("level") != null ? ((Double) body.get("level")).intValue() : null;
            
            if (level != null) {
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        player.setLevel(level);
                    }
                }.runTask(apiServer.getPlugin());
            }
            
            return gson.toJson(Map.of("success", true, "message", "Level updated"));
        });
        
        // Set game mode
        Spark.post("/api/players/:name/gamemode", (request, response) -> {
            String playerName = request.params("name");
            Player player = Bukkit.getPlayer(playerName);
            
            if (player == null) {
                response.status(404);
                return gson.toJson(Map.of("error", "Player not found"));
            }
            
            @SuppressWarnings("unchecked")
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String gameModeStr = body.get("gameMode");
            
            try {
                org.bukkit.GameMode gameMode = org.bukkit.GameMode.valueOf(gameModeStr.toUpperCase());
                new BukkitRunnable() {
                    @Override
                    public void run() {
                        player.setGameMode(gameMode);
                    }
                }.runTask(apiServer.getPlugin());
                
                return gson.toJson(Map.of("success", true, "message", "Game mode updated"));
            } catch (IllegalArgumentException e) {
                response.status(400);
                return gson.toJson(Map.of("error", "Invalid game mode: " + gameModeStr));
            }
        });
    }
    
    private static ItemStack getItemAtSlot(Player player, int slot) {
        if (slot >= 0 && slot < 36) {
            ItemStack item = player.getInventory().getItem(slot);
            return item != null ? item.clone() : null;
        } else if (slot == 36) {
            ItemStack item = player.getInventory().getBoots();
            return item != null ? item.clone() : null;
        } else if (slot == 37) {
            ItemStack item = player.getInventory().getLeggings();
            return item != null ? item.clone() : null;
        } else if (slot == 38) {
            ItemStack item = player.getInventory().getChestplate();
            return item != null ? item.clone() : null;
        } else if (slot == 39) {
            ItemStack item = player.getInventory().getHelmet();
            return item != null ? item.clone() : null;
        } else if (slot == 40) {
            ItemStack item = player.getInventory().getItemInOffHand();
            return item != null ? item.clone() : null;
        }
        return null;
    }
    
    private static void setItemAtSlot(Player player, int slot, ItemStack item) {
        if (slot >= 0 && slot < 36) {
            player.getInventory().setItem(slot, item);
        } else if (slot == 36) {
            player.getInventory().setBoots(item);
        } else if (slot == 37) {
            player.getInventory().setLeggings(item);
        } else if (slot == 38) {
            player.getInventory().setChestplate(item);
        } else if (slot == 39) {
            player.getInventory().setHelmet(item);
        } else if (slot == 40) {
            player.getInventory().setItemInOffHand(item);
        }
    }
}

