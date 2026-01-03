package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import spark.Spark;

import java.lang.management.ManagementFactory;
import java.util.*;

public class PerformanceHandler {
    
    private static final List<PerformanceData> performanceHistory = new ArrayList<>();
    private static final int MAX_HISTORY = 100;
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        Spark.get("/api/performance", (request, response) -> {
            Runtime runtime = Runtime.getRuntime();
            long totalMemory = runtime.totalMemory();
            long freeMemory = runtime.freeMemory();
            long usedMemory = totalMemory - freeMemory;
            long maxMemory = runtime.maxMemory();
            
            double cpuUsage = getCpuUsage();
            double ramUsage = (usedMemory * 100.0) / maxMemory;
            
            // Add to history
            PerformanceData data = new PerformanceData(
                new Date(),
                cpuUsage,
                ramUsage,
                20.0 // TPS placeholder
            );
            
            performanceHistory.add(data);
            if (performanceHistory.size() > MAX_HISTORY) {
                performanceHistory.remove(0);
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("cpu", cpuUsage);
            result.put("ram", ramUsage);
            result.put("ramUsed", usedMemory / (1024 * 1024)); // MB
            result.put("ramTotal", maxMemory / (1024 * 1024)); // MB
            result.put("tps", 20.0);
            result.put("history", performanceHistory.subList(
                Math.max(0, performanceHistory.size() - 20), 
                performanceHistory.size()
            ));
            
            return gson.toJson(result);
        });
    }
    
    private static double getCpuUsage() {
        try {
            com.sun.management.OperatingSystemMXBean osBean = 
                ManagementFactory.getPlatformMXBean(com.sun.management.OperatingSystemMXBean.class);
            double load = osBean.getProcessCpuLoad();
            return load >= 0 ? load * 100 : 0.0;
        } catch (Exception e) {
            return 0.0;
        }
    }
    
    public static class PerformanceData {
        public Date time;
        public double cpu;
        public double ram;
        public double tps;
        
        public PerformanceData(Date time, double cpu, double ram, double tps) {
            this.time = time;
            this.cpu = cpu;
            this.ram = ram;
            this.tps = tps;
        }
    }
}

