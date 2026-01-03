const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';
const API_KEY = import.meta.env.VITE_API_KEY || '';

export interface ApiResponse<T> {
  data?: T;
  error?: string;
}

async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const headers = {
    'Content-Type': 'application/json',
    'X-API-Key': API_KEY,
    ...options.headers,
  };

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Unauthorized - Check API key');
    }
    const error = await response.json().catch(() => ({ error: 'Unknown error' }));
    throw new Error(error.error || `HTTP ${response.status}`);
  }

  return response.json();
}

// Health check (no auth required)
export async function checkHealth(): Promise<{ status: string; message: string }> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      if (response.status === 401) {
        throw new Error('Unauthorized - API key may be incorrect');
    }
      throw new Error(`Server responded with status ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error: any) {
    // Network error or CORS issue
    if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
      throw new Error(`Cannot connect to ${API_BASE_URL}. Check if plugin is running and URL is correct.`);
    }
    throw error;
  }
}

// Status
export async function getStatus() {
  return apiRequest<any>('/api/status');
}

// Console
export async function getConsoleLog() {
  return apiRequest<{ lines: any[] }>('/api/console');
}

export async function executeCommand(command: string) {
  return apiRequest('/api/console/command', {
    method: 'POST',
    body: JSON.stringify({ command }),
  });
}

export async function clearConsole() {
  return apiRequest('/api/console', {
    method: 'DELETE',
  });
}

// Players
export async function getPlayers() {
  return apiRequest<{ players: any[]; count: number }>('/api/players');
}

export async function kickPlayer(name: string, reason: string = 'Kicked from server') {
  return apiRequest(`/api/players/${name}/kick`, {
    method: 'POST',
    body: JSON.stringify({ reason }),
  });
}

// Player Inventory
export async function getPlayerInventory(name: string) {
  return apiRequest<{ items: any[]; player: string }>(`/api/players/${name}/inventory`);
}

export async function updatePlayerInventorySlot(name: string, slot: number, material?: string, amount: number = 1) {
  return apiRequest(`/api/players/${name}/inventory/${slot}`, {
    method: 'POST',
    body: JSON.stringify({ material: material || null, amount }),
  });
}

export async function movePlayerInventoryItem(name: string, fromSlot: number, toSlot: number) {
  return apiRequest(`/api/players/${name}/inventory/move`, {
    method: 'POST',
    body: JSON.stringify({ fromSlot, toSlot }),
  });
}

// Player Management
export async function getPlayerInfo(name: string) {
  return apiRequest<any>(`/api/players/${name}/info`);
}

export async function teleportPlayer(name: string, target?: string, coords?: { x: number; y: number; z: number }) {
  return apiRequest(`/api/players/${name}/teleport`, {
    method: 'POST',
    body: JSON.stringify(target ? { target } : coords),
  });
}

export async function setPlayerHealth(name: string, health: number) {
  return apiRequest(`/api/players/${name}/health`, {
    method: 'POST',
    body: JSON.stringify({ health }),
  });
}

export async function setPlayerFood(name: string, foodLevel: number) {
  return apiRequest(`/api/players/${name}/food`, {
    method: 'POST',
    body: JSON.stringify({ foodLevel }),
  });
}

export async function setPlayerLevel(name: string, level: number) {
  return apiRequest(`/api/players/${name}/level`, {
    method: 'POST',
    body: JSON.stringify({ level }),
  });
}

export async function setPlayerGameMode(name: string, gameMode: string) {
  return apiRequest(`/api/players/${name}/gamemode`, {
    method: 'POST',
    body: JSON.stringify({ gameMode }),
  });
}

// Plugins
export async function getPlugins() {
  return apiRequest<{ plugins: any[]; enabled: number; total: number }>('/api/plugins');
}

// Performance
export async function getPerformance() {
  return apiRequest<any>('/api/performance');
}

// Chat
export async function getChatMessages() {
  return apiRequest<{ messages: any[] }>('/api/chat');
}

export async function sendChatMessage(message: string) {
  return apiRequest('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}

// Backups
export async function getBackups() {
  return apiRequest<{ backups: any[] }>('/api/backups');
}

export async function createBackup() {
  return apiRequest('/api/backups', {
    method: 'POST',
  });
}

// World
export async function getWorldInfo() {
  return apiRequest<any>('/api/world');
}

export async function setWeather(weather: string) {
  return apiRequest('/api/world/weather', {
    method: 'POST',
    body: JSON.stringify({ weather }),
  });
}

export async function setTime(time: string) {
  return apiRequest('/api/world/time', {
    method: 'POST',
    body: JSON.stringify({ time }),
  });
}

export async function saveWorld() {
  return apiRequest('/api/world/save', {
    method: 'POST',
  });
}

export async function restartServer() {
  return apiRequest('/api/server/restart', {
    method: 'POST',
  });
}

