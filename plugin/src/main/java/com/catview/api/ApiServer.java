package com.catview.api;

import com.catview.CatViewPlugin;
import com.catview.api.handlers.*;
import com.google.gson.Gson;
import spark.Spark;

public class ApiServer {
    
    private final CatViewPlugin plugin;
    private final int port;
    private final String apiKey;
    private final Gson gson;
    private boolean running = false;
    
    public ApiServer(CatViewPlugin plugin, int port, String apiKey) {
        this.plugin = plugin;
        this.port = port;
        this.apiKey = apiKey;
        this.gson = new Gson();
    }
    
    public void start() {
        if (running) return;
        
        Spark.port(port);
        Spark.init();
        
        // CORS headers
        Spark.before((request, response) -> {
            response.header("Access-Control-Allow-Origin", "*");
            response.header("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
            response.header("Access-Control-Allow-Headers", "Content-Type, Authorization, X-API-Key");
            response.type("application/json");
        });
        
        Spark.options("/*", (request, response) -> {
            return "";
        });
        
        // Health check endpoint (no auth required) - register BEFORE auth middleware
        Spark.get("/api/health", (request, response) -> {
            return gson.toJson(new StatusResponse("ok", "Plugin is running"));
        });
        
        // Authentication middleware (skip for OPTIONS and health check)
        Spark.before("/api/*", (request, response) -> {
            // Skip authentication for OPTIONS requests (CORS preflight)
            if ("OPTIONS".equals(request.requestMethod())) {
                return;
            }
            // Skip authentication for health check
            if (request.pathInfo().equals("/api/health")) {
                return;
            }
            String providedKey = request.headers("X-API-Key");
            if (providedKey == null || !providedKey.equals(apiKey)) {
                Spark.halt(401, gson.toJson(new ErrorResponse("Unauthorized")));
            }
        });
        
        // Initialize handlers
        StatusHandler.register(this);
        ConsoleHandler.register(this);
        PlayersHandler.register(this);
        PluginsHandler.register(this);
        PerformanceHandler.register(this);
        ChatHandler.register(this);
        BackupHandler.register(this);
        WorldHandler.register(this);
        
        running = true;
    }
    
    public void stop() {
        if (!running) return;
        Spark.stop();
        running = false;
    }
    
    public CatViewPlugin getPlugin() {
        return plugin;
    }
    
    public Gson getGson() {
        return gson;
    }
    
    public static class ErrorResponse {
        public String error;
        
        public ErrorResponse(String error) {
            this.error = error;
        }
    }
    
    public static class StatusResponse {
        public String status;
        public String message;
        
        public StatusResponse(String status, String message) {
            this.status = status;
            this.message = message;
        }
    }
}

