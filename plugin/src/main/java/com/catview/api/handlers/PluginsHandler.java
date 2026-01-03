package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import org.bukkit.plugin.Plugin;
import spark.Spark;

import java.util.*;

public class PluginsHandler {
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        Spark.get("/api/plugins", (request, response) -> {
            List<Map<String, Object>> plugins = new ArrayList<>();
            
            for (Plugin plugin : Bukkit.getPluginManager().getPlugins()) {
                Map<String, Object> pluginData = new HashMap<>();
                pluginData.put("name", plugin.getName());
                pluginData.put("version", plugin.getDescription().getVersion());
                pluginData.put("status", plugin.isEnabled() ? "enabled" : "disabled");
                pluginData.put("hasUpdate", false); // Would need to check plugin update API
                plugins.add(pluginData);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("plugins", plugins);
            result.put("enabled", (int) plugins.stream().filter(p -> "enabled".equals(p.get("status"))).count());
            result.put("total", plugins.size());
            
            return gson.toJson(result);
        });
    }
}

