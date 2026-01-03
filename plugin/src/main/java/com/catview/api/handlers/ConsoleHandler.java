package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import org.bukkit.scheduler.BukkitRunnable;
import spark.Spark;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class ConsoleHandler {
    
    private static final List<ConsoleLine> consoleLog = new CopyOnWriteArrayList<>();
    private static final int MAX_LOG_SIZE = 1000;
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        // Get console log
        Spark.get("/api/console", (request, response) -> {
            Map<String, Object> result = new HashMap<>();
            result.put("lines", consoleLog);
            return gson.toJson(result);
        });
        
        // Execute command
        Spark.post("/api/console/command", (request, response) -> {
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String command = body.get("command");
            
            if (command == null || command.trim().isEmpty()) {
                response.status(400);
                return gson.toJson(Map.of("error", "Command is required"));
            }
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    addConsoleLine("command", "> " + command);
                    Bukkit.dispatchCommand(Bukkit.getConsoleSender(), command);
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "Command executed"));
        });
        
        // Clear console
        Spark.delete("/api/console", (request, response) -> {
            consoleLog.clear();
            addConsoleLine("info", "[Console] Cleared");
            return gson.toJson(Map.of("success", true));
        });
    }
    
    public static void addConsoleLine(String type, String message) {
        String time = new java.text.SimpleDateFormat("HH:mm:ss").format(new Date());
        consoleLog.add(new ConsoleLine(time, type, message));
        
        if (consoleLog.size() > MAX_LOG_SIZE) {
            consoleLog.remove(0);
        }
    }
    
    public static class ConsoleLine {
        public String time;
        public String type;
        public String message;
        
        public ConsoleLine(String time, String type, String message) {
            this.time = time;
            this.type = type;
            this.message = message;
        }
    }
}

