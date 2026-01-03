package com.catview.listeners;

import com.catview.api.handlers.ConsoleHandler;
import org.bukkit.event.EventHandler;
import org.bukkit.event.EventPriority;
import org.bukkit.event.Listener;
import org.bukkit.event.server.ServerCommandEvent;

public class ConsoleListener implements Listener {
    
    @EventHandler(priority = EventPriority.MONITOR)
    public void onConsoleCommand(ServerCommandEvent event) {
        if (event.getCommand().startsWith("catview")) {
            return; // Don't log our own commands
        }
        ConsoleHandler.addConsoleLine("info", "[Server] " + event.getCommand());
    }
}

