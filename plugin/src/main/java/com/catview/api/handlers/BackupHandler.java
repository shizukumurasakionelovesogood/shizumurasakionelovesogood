package com.catview.api.handlers;

import com.catview.api.ApiServer;
import com.google.gson.Gson;
import org.bukkit.Bukkit;
import org.bukkit.World;
import org.bukkit.scheduler.BukkitRunnable;
import spark.Spark;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

public class BackupHandler {
    
    private static final SimpleDateFormat dateFormat = new SimpleDateFormat("yyyy-MM-dd_HH-mm-ss");
    
    public static void register(ApiServer apiServer) {
        Gson gson = apiServer.getGson();
        
        // Get backups list
        Spark.get("/api/backups", (request, response) -> {
            List<Map<String, Object>> backups = new ArrayList<>();
            
            File backupDir = new File(apiServer.getPlugin().getDataFolder(), "backups");
            if (backupDir.exists() && backupDir.isDirectory()) {
                File[] files = backupDir.listFiles((dir, name) -> name.endsWith(".zip"));
                if (files != null) {
                    // Sort by date (newest first)
                    Arrays.sort(files, (f1, f2) -> Long.compare(f2.lastModified(), f1.lastModified()));
                    
                    for (File file : files) {
                        Map<String, Object> backup = new HashMap<>();
                        backup.put("id", file.getName());
                        backup.put("name", file.getName().replace(".zip", ""));
                        
                        long sizeMB = file.length() / (1024 * 1024);
                        if (sizeMB == 0 && file.length() > 0) {
                            backup.put("size", (file.length() / 1024) + " KB");
                        } else {
                            backup.put("size", sizeMB + " MB");
                        }
                        
                        backup.put("date", new SimpleDateFormat("yyyy-MM-dd HH:mm").format(new Date(file.lastModified())));
                        backup.put("type", "manual");
                        backups.add(backup);
                    }
                }
            }
            
            Map<String, Object> result = new HashMap<>();
            result.put("backups", backups);
            
            return gson.toJson(result);
        });
        
        // Create backup
        Spark.post("/api/backups", (request, response) -> {
            new BukkitRunnable() {
                @Override
                public void run() {
                    try {
                        // Save world first
                        Bukkit.dispatchCommand(Bukkit.getConsoleSender(), "save-all");
                        
                        // Wait a bit for save to complete
                        new BukkitRunnable() {
                            @Override
                            public void run() {
                                createBackupFile(apiServer);
                            }
                        }.runTaskLater(apiServer.getPlugin(), 40L); // 2 seconds delay (40 ticks)
                        
                    } catch (Exception e) {
                        apiServer.getPlugin().getLogger().severe("Error creating backup: " + e.getMessage());
                        e.printStackTrace();
                    }
                }
            }.runTask(apiServer.getPlugin());
            
            return gson.toJson(Map.of("success", true, "message", "Backup initiated"));
        });
    }
    
    private static void createBackupFile(ApiServer apiServer) {
        try {
            File backupDir = new File(apiServer.getPlugin().getDataFolder(), "backups");
            if (!backupDir.exists()) {
                backupDir.mkdirs();
            }
            
            String timestamp = dateFormat.format(new Date());
            String backupName = "backup_" + timestamp + ".zip";
            File backupFile = new File(backupDir, backupName);
            
            try (ZipOutputStream zos = new ZipOutputStream(new FileOutputStream(backupFile))) {
                // Backup worlds
                for (World world : Bukkit.getWorlds()) {
                    File worldFolder = world.getWorldFolder();
                    if (worldFolder.exists()) {
                        zipFolder(worldFolder, worldFolder.getName(), zos);
                    }
                }
                
                zos.finish();
            }
            
            apiServer.getPlugin().getLogger().info("Backup created: " + backupName);
            
        } catch (Exception e) {
            apiServer.getPlugin().getLogger().severe("Error creating backup file: " + e.getMessage());
            e.printStackTrace();
        }
    }
    
    private static void zipFolder(File folder, String parentPath, ZipOutputStream zos) throws IOException {
        File[] files = folder.listFiles();
        if (files == null) return;
        
        for (File file : files) {
            String entryName = parentPath + "/" + file.getName();
            
            if (file.isDirectory()) {
                // Skip some unnecessary folders
                if (file.getName().equals("cache") || file.getName().equals("logs")) {
                    continue;
                }
                zipFolder(file, entryName, zos);
            } else {
                // Skip some unnecessary files
                if (file.getName().endsWith(".log") || file.getName().endsWith(".log.gz")) {
                    continue;
                }
                
                try (FileInputStream fis = new FileInputStream(file)) {
                    ZipEntry zipEntry = new ZipEntry(entryName);
                    zos.putNextEntry(zipEntry);
                    
                    byte[] buffer = new byte[8192];
                    int length;
                    while ((length = fis.read(buffer)) > 0) {
                        zos.write(buffer, 0, length);
                    }
                    zos.closeEntry();
                }
            }
        }
    }
}

