package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import org.bukkit.World;
import org.bukkit.scheduler.BukkitRunnable;
import spark.Spark;

import java.util.*;

public class WorldHandler {
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        // Get world info
        Spark.get("/api/world", (request, response) -> {
            World world = Bukkit.getWorlds().get(0);
            Map<String, Object> worldData = new HashMap<>();
            worldData.put("name", world.getName());
            worldData.put("time", world.getTime());
            worldData.put("weather", world.hasStorm() ? "rain" : (world.isThundering() ? "thunder" : "clear"));
            return gson.toJson(worldData);
        });
        
        // Set weather
        Spark.post("/api/world/weather", (request, response) -> {
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String weather = body.get("weather");
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    World world = Bukkit.getWorlds().get(0);
                    if ("clear".equals(weather)) {
                        world.setStorm(false);
                        world.setThundering(false);
                    } else if ("rain".equals(weather)) {
                        world.setStorm(true);
                        world.setThundering(false);
                    } else if ("thunder".equals(weather)) {
                        world.setStorm(true);
                        world.setThundering(true);
                    }
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true));
        });
        
        // Set time
        Spark.post("/api/world/time", (request, response) -> {
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String time = body.get("time");
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    World world = Bukkit.getWorlds().get(0);
                    if ("day".equals(time)) {
                        world.setTime(1000);
                    } else if ("night".equals(time)) {
                        world.setTime(13000);
                    }
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true));
        });
        
        // Save world
        Spark.post("/api/world/save", (request, response) -> {
            new BukkitRunnable() {
                @Override
                public void run() {
                    Bukkit.dispatchCommand(Bukkit.getConsoleSender(), "save-all");
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "World saved"));
        });
        
        // Restart server
        Spark.post("/api/server/restart", (request, response) -> {
            new BukkitRunnable() {
                @Override
                public void run() {
                    Bukkit.dispatchCommand(Bukkit.getConsoleSender(), "restart");
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "Restart initiated"));
        });
    }
}

