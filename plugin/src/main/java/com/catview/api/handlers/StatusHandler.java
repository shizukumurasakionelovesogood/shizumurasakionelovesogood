package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import spark.Spark;

import java.lang.management.ManagementFactory;
import java.util.HashMap;
import java.util.Map;

public class StatusHandler {
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        Spark.get("/api/status", (request, response) -> {
            Map<String, Object> status = new HashMap<>();
            
            // Server status - if we can get the server, it's running
            status.put("online", true);
            status.put("players", Bukkit.getOnlinePlayers().size());
            status.put("maxPlayers", Bukkit.getMaxPlayers());
            status.put("version", Bukkit.getVersion());
            
            // Performance metrics
            Runtime runtime = Runtime.getRuntime();
            long totalMemory = runtime.totalMemory();
            long freeMemory = runtime.freeMemory();
            long usedMemory = totalMemory - freeMemory;
            long maxMemory = runtime.maxMemory();
            
            status.put("cpu", getCpuUsage());
            status.put("ramUsed", usedMemory / (1024 * 1024)); // MB
            status.put("ramTotal", maxMemory / (1024 * 1024)); // MB
            status.put("ramPercent", (usedMemory * 100) / maxMemory);
            
            // TPS calculation (simplified - in production use a proper TPS calculator)
            status.put("tps", 20.0); // Placeholder
            
            return gson.toJson(status);
        });
    }
    
    private static double getCpuUsage() {
        try {
            com.sun.management.OperatingSystemMXBean osBean = 
                ManagementFactory.getPlatformMXBean(com.sun.management.OperatingSystemMXBean.class);
            return osBean.getProcessCpuLoad() * 100;
        } catch (Exception e) {
            return 0.0;
        }
    }
}

