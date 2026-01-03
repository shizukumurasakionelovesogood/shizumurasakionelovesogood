package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import org.bukkit.scheduler.BukkitRunnable;
import spark.Spark;

import java.util.*;
import java.util.concurrent.CopyOnWriteArrayList;

public class ChatHandler {
    
    private static final List<ChatMessage> chatMessages = new CopyOnWriteArrayList<>();
    private static final int MAX_MESSAGES = 500;
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        // Get chat messages
        Spark.get("/api/chat", (request, response) -> {
            Map<String, Object> result = new HashMap<>();
            result.put("messages", chatMessages);
            return gson.toJson(result);
        });
        
        // Send message
        Spark.post("/api/chat", (request, response) -> {
            Map<String, String> body = gson.fromJson(request.body(), Map.class);
            String message = body.get("message");
            
            if (message == null || message.trim().isEmpty()) {
                response.status(400);
                return gson.toJson(Map.of("error", "Message is required"));
            }
            
            new BukkitRunnable() {
                @Override
                public void run() {
                    Bukkit.broadcastMessage("[Web] " + message);
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true));
        });
    }
    
    public static void addChatMessage(String player, String message) {
        String time = new java.text.SimpleDateFormat("HH:mm").format(new Date());
        chatMessages.add(new ChatMessage(player, message, time));
        
        if (chatMessages.size() > MAX_MESSAGES) {
            chatMessages.remove(0);
        }
    }
    
    public static class ChatMessage {
        public String player;
        public String message;
        public String time;
        
        public ChatMessage(String player, String message, String time) {
            this.player = player;
            this.message = message;
            this.time = time;
        }
    }
}

