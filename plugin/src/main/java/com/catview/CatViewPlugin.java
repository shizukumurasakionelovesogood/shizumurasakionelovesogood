package com.catview;

import com.catview.api.ApiServer;
import com.catview.config.ConfigManager;
import com.catview.listeners.ChatListener;
import com.catview.listeners.ConsoleListener;
import org.bukkit.plugin.java.JavaPlugin;

public class CatViewPlugin extends JavaPlugin {
    
    private static CatViewPlugin instance;
    private ApiServer apiServer;
    private ConfigManager configManager;
    
    @Override
    public void onEnable() {
        instance = this;
        
        // Load configuration
        saveDefaultConfig();
        configManager = new ConfigManager(this);
        
        // Initialize API server
        int port = getConfig().getInt("api.port", 8081);
        String apiKey = getConfig().getString("api.key", "");
        
        if (apiKey.isEmpty()) {
            apiKey = generateApiKey();
            getConfig().set("api.key", apiKey);
            saveConfig();
            getLogger().info("Generated API key: " + apiKey);
        }
        
        apiServer = new ApiServer(this, port, apiKey);
        apiServer.start();
        
        // Register event listeners
        getServer().getPluginManager().registerEvents(new ChatListener(), this);
        getServer().getPluginManager().registerEvents(new ConsoleListener(), this);
        
        getLogger().info("CatView Plugin enabled! API running on port " + port);
        getLogger().info("API Key: " + apiKey);
    }
    
    @Override
    public void onDisable() {
        if (apiServer != null) {
            apiServer.stop();
        }
        getLogger().info("CatView Plugin disabled!");
    }
    
    private String generateApiKey() {
        return java.util.UUID.randomUUID().toString().replace("-", "");
    }
    
    public static CatViewPlugin getInstance() {
        return instance;
    }
    
    public ApiServer getApiServer() {
        return apiServer;
    }
    
    public ConfigManager getConfigManager() {
        return configManager;
    }
}

