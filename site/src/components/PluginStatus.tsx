import { useState, useEffect } from "react";
import { AlertCircle, CheckCircle2, Loader2 } from "lucide-react";
import { checkHealth } from "@/lib/api";
import { Alert, AlertDescription, AlertTitle } from "./ui/alert";

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8081';

const PluginStatus = () => {
  const [status, setStatus] = useState<"checking" | "connected" | "disconnected">("checking");
  const [message, setMessage] = useState("");
  const [lastError, setLastError] = useState<string>("");

  useEffect(() => {
    const checkConnection = async () => {
      try {
        const result = await checkHealth();
        setStatus("connected");
        setMessage(result.message || "Plugin is running");
        setLastError("");
      } catch (error: any) {
        setStatus("disconnected");
        const errorMsg = error.message || "Cannot connect to plugin";
        setMessage(errorMsg);
        setLastError(errorMsg);
      }
    };

    // Check immediately
    checkConnection();
    // Then check every 5 seconds
    const interval = setInterval(checkConnection, 5000);

    return () => clearInterval(interval);
  }, []);

  if (status === "checking") {
    return (
      <Alert className="mb-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        <AlertTitle>Проверка подключения...</AlertTitle>
        <AlertDescription>Подключение к плагину на сервере</AlertDescription>
      </Alert>
    );
  }

  if (status === "disconnected") {
    return (
      <Alert variant="destructive" className="mb-4">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Плагин не подключен</AlertTitle>
        <AlertDescription className="space-y-1">
          <div>{message}</div>
          <div className="text-xs text-muted-foreground mt-1">
            URL: {API_BASE_URL}
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <Alert className="mb-4 border-success/50 bg-success/10">
      <CheckCircle2 className="h-4 w-4 text-success" />
      <AlertTitle className="text-success">Плагин подключен</AlertTitle>
      <AlertDescription className="text-success/80">{message}</AlertDescription>
    </Alert>
  );
};

export default PluginStatus;

