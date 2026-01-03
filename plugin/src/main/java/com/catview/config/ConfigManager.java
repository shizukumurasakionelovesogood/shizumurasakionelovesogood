package com.catview.config;

import com.catview.CatViewPlugin;
import org.bukkit.configuration.file.FileConfiguration;

public class ConfigManager {
    
    private final CatViewPlugin plugin;
    
    public ConfigManager(CatViewPlugin plugin) {
        this.plugin = plugin;
    }
    
    public FileConfiguration getConfig() {
        return plugin.getConfig();
    }
    
    public void reloadConfig() {
        plugin.reloadConfig();
    }
}

