"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Globe, Loader2, Lock, Server, ServerPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { ColoredIcon } from "@/components/ui/colored-icon";
import { TogglePasswordInput } from "@/components/ui/toggle-password-input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { useCurrentUser } from "@/hooks/use-current-user";
import { useConfiguration } from "@/contexts/configuration-context";
import { useGlobalRefresh } from "@/contexts/global-refresh-context";
import { authenticatedRequestWithRecovery } from "@/lib/client-session-csrf";
import { defaultAPIConfig } from "@/lib/default-config";
import type { ServerAddress } from "@/lib/types";

const DEFAULT_MAX_LOG_LINES = 500;

interface SetupServerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function parseServerUrl(url: string): { hostname: string; port: string } | null {
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return {
      hostname: parsed.hostname,
      port: parsed.port || defaultAPIConfig.duplicatiPort.toString(),
    };
  } catch {
    return null;
  }
}

function defaultDuplistatusUrl(): string {
  if (typeof window === "undefined") {
    return "/api/upload";
  }
  return `${window.location.origin}/api/upload`;
}

export function SetupServerButton() {
  const { t } = useTranslation();
  const currentUser = useCurrentUser();
  const [open, setOpen] = useState(false);

  if (currentUser?.isAdmin !== true) {
    return null;
  }

  return (
    <>
      <Button
        type="button"
        variant="outline"
        onClick={() => setOpen(true)}
        data-screenshot-target="setup-server-trigger"
      >
        <ServerPlus className="h-4 w-4" />
        {t("Set up new server")}
      </Button>
      <SetupServerModal open={open} onOpenChange={setOpen} />
    </>
  );
}

function SetupServerModal({ open, onOpenChange }: SetupServerModalProps) {
  const { t } = useTranslation();
  const { toast } = useToast();
  const { refreshConfigSilently } = useConfiguration();
  const { refreshDashboard } = useGlobalRefresh();
  const [serverAddresses, setServerAddresses] = useState<ServerAddress[]>([]);
  const [isLoadingServers, setIsLoadingServers] = useState(false);
  const [selectedServerId, setSelectedServerId] = useState("new-server");
  const [hostname, setHostname] = useState("");
  const [port, setPort] = useState(defaultAPIConfig.duplicatiPort.toString());
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [duplistatusUrl, setDuplistatusUrl] = useState(defaultDuplistatusUrl);
  const [maxLogLines, setMaxLogLines] = useState(String(DEFAULT_MAX_LOG_LINES));
  const [collectNow, setCollectNow] = useState(true);
  const [requireApiKey, setRequireApiKey] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedServer = serverAddresses.find((server) => server.id === selectedServerId);
  const usingStoredPassword = Boolean(
    selectedServerId !== "new-server" && selectedServer?.hasPassword && password.trim() === ""
  );

  const safeClearPassword = () => {
    const currentPassword = password;
    const randomStr = "x".repeat(Math.max(currentPassword.length, 100));
    setPassword(randomStr);
    setTimeout(() => {
      setPassword("");
    }, 0);
  };

  const resetForm = useCallback(() => {
    setSelectedServerId("new-server");
    setHostname("");
    setPort(defaultAPIConfig.duplicatiPort.toString());
    setShowPassword(false);
    setDuplistatusUrl(defaultDuplistatusUrl());
    setMaxLogLines(String(DEFAULT_MAX_LOG_LINES));
    setCollectNow(true);
    setIsSubmitting(false);
  }, []);

  const fetchServerAddresses = useCallback(async () => {
    try {
      setIsLoadingServers(true);
      const response = await authenticatedRequestWithRecovery("/api/servers?includeBackups=true");
      if (!response.ok) {
        throw new Error("Failed to load server connections");
      }
      const data = await response.json() as ServerAddress[];
      const validServers = (data || [])
        .filter((server) => {
          if (!server.server_url || server.server_url.trim() === "") {
            return false;
          }
          try {
            const url = new URL(server.server_url);
            return ["http:", "https:"].includes(url.protocol);
          } catch {
            return false;
          }
        })
        .reduce((uniqueServers: ServerAddress[], server: ServerAddress) => {
          if (!uniqueServers.find((existing) => existing.id === server.id)) {
            uniqueServers.push(server);
          }
          return uniqueServers;
        }, [])
        .sort((left, right) => (left.alias || left.name).localeCompare(right.alias || right.name));
      setServerAddresses(validServers);
    } catch (error) {
      console.error("Error fetching server connections:", error instanceof Error ? error.message : String(error));
      toast({
        title: t("Error"),
        description: t("Failed to load server connections"),
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsLoadingServers(false);
    }
  }, [t, toast]);

  const fetchRequireApiKey = useCallback(async () => {
    try {
      const response = await authenticatedRequestWithRecovery("/api/configuration/external-api-security");
      if (!response.ok) {
        return;
      }
      const data = await response.json() as { requireApiKey?: boolean };
      setRequireApiKey(data.requireApiKey === true);
    } catch {
      setRequireApiKey(false);
    }
  }, []);

  useEffect(() => {
    if (!open) {
      safeClearPassword();
      resetForm();
      return;
    }
    setDuplistatusUrl(defaultDuplistatusUrl());
    void fetchServerAddresses();
    void fetchRequireApiKey();
    // Password clearing uses the latest password value when the dialog closes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, fetchRequireApiKey, fetchServerAddresses, resetForm]);

  const handleServerSelect = (serverId: string) => {
    setSelectedServerId(serverId);
    setPassword("");
    if (serverId === "new-server") {
      setHostname("");
      setPort(defaultAPIConfig.duplicatiPort.toString());
      return;
    }
    const server = serverAddresses.find((entry) => entry.id === serverId);
    const parsed = server ? parseServerUrl(server.server_url) : null;
    if (parsed) {
      setHostname(parsed.hostname);
      setPort(parsed.port);
    }
  };

  const formatConnectionError = (errorMessage: string) => {
    if (errorMessage.includes("Master key is invalid") || errorMessage.includes("MASTER_KEY_INVALID")) {
      return {
        title: t("Master Key Invalid"),
        description: t("The master key is no longer valid. All encrypted passwords and settings must be reconfigured."),
      };
    }
    if (errorMessage.includes("Could not establish connection with any protocol")) {
      return {
        title: t("Connection Failed"),
        description: t(
          "Unable to connect to {{host}}:{{port}}. Please check: Server is running and accessible, hostname/IP address is correct, port number is correct, and network connectivity.",
          { host: hostname, port }
        ),
      };
    }
    if (errorMessage.includes("EHOSTUNREACH")) {
      return {
        title: t("Host Unreachable"),
        description: t(
          "Cannot reach {{host}}:{{port}}. The server may be down or the network address is incorrect.",
          { host: hostname, port }
        ),
      };
    }
    if (errorMessage.includes("ECONNREFUSED")) {
      return {
        title: t("Connection Refused"),
        description: t(
          "{{host}}:{{port}} refused the connection. The Duplicati service may not be running on this port.",
          { host: hostname, port }
        ),
      };
    }
    if (errorMessage.includes("ETIMEDOUT")) {
      return {
        title: t("Connection Timeout"),
        description: t(
          "Connection to {{host}}:{{port}} timed out. Check network connectivity and firewall settings.",
          { host: hostname, port }
        ),
      };
    }
    if (errorMessage.includes("unauthorized") || errorMessage.includes("401") || errorMessage.includes("Login failed")) {
      return {
        title: t("Authentication Failed"),
        description: t(
          "Invalid password for {{host}}:{{port}}. Please check your Duplicati password.",
          { host: hostname, port }
        ),
      };
    }
    if (errorMessage.includes("ENOTFOUND")) {
      return {
        title: t("Host Not Found"),
        description: t(
          'Cannot resolve hostname "{{host}}". Please check the server name or IP address.',
          { host: hostname }
        ),
      };
    }
    return {
      title: t("Setup failed"),
      description: errorMessage.replace(/\\n/g, " ").replace(/\n/g, " ").trim(),
    };
  };

  const handleSubmit = async () => {
    const parsedMaxLogLines = Number.parseInt(maxLogLines, 10);
    if (!Number.isInteger(parsedMaxLogLines) || parsedMaxLogLines < 0) {
      toast({
        title: t("Error"),
        description: t("Max log lines must be a non-negative integer"),
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    if (selectedServerId === "new-server" && (!hostname.trim() || !password.trim())) {
      toast({
        title: t("Error"),
        description: t("Please enter a hostname and password"),
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    if (selectedServerId !== "new-server" && !usingStoredPassword && !password.trim() && !selectedServer?.hasPassword) {
      toast({
        title: t("Error"),
        description: t("Please enter a password"),
        variant: "destructive",
        duration: 3000,
      });
      return;
    }
    if (!duplistatusUrl.trim()) {
      toast({
        title: t("Error"),
        description: t("Please enter the duplistatus URL"),
        variant: "destructive",
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const requestBody: Record<string, unknown> = {
        duplistatusUrl: duplistatusUrl.trim(),
        maxLogLines: parsedMaxLogLines,
      };
      if (selectedServerId !== "new-server") {
        requestBody.serverId = selectedServerId;
        if (hostname.trim()) {
          requestBody.hostname = hostname.trim();
        }
        requestBody.port = Number.parseInt(port, 10) || defaultAPIConfig.duplicatiPort;
        if (password.trim()) {
          requestBody.password = password;
        }
      } else {
        requestBody.hostname = hostname.trim();
        requestBody.port = Number.parseInt(port, 10) || defaultAPIConfig.duplicatiPort;
        requestBody.password = password;
      }

      const response = await authenticatedRequestWithRecovery("/api/servers/setup", {
        method: "POST",
        body: JSON.stringify(requestBody),
      });
      const result = await response.json() as {
        error?: string;
        serverId?: string;
        serverName?: string;
        serverAlias?: string;
      };
      if (!response.ok) {
        throw new Error(result.error || "Failed to set up server");
      }

      const serverName = result.serverAlias || result.serverName || hostname || t("server");
      toast({
        title: t("Server configured"),
        description: t("Duplicati reporting settings were applied to {{serverName}}.", { serverName }),
        duration: 4000,
      });

      if (collectNow && result.serverId) {
        const collectResponse = await authenticatedRequestWithRecovery("/api/backups/collect", {
          method: "POST",
          body: JSON.stringify({ serverId: result.serverId, downloadJson: false }),
        });
        const collectResult = await collectResponse.json() as {
          error?: string;
          stats?: { processed: number; skipped: number; errors: number };
        };
        if (!collectResponse.ok) {
          toast({
            title: t("Server configured, but collection failed"),
            description: collectResult.error || t("Failed to collect backups"),
            variant: "destructive",
            duration: 8000,
          });
        } else {
          toast({
            title: t("Backups collected successfully from {{serverName}}", { serverName }),
            description: `${t("Processed: {{count}} backups", { plurals: true, count: collectResult.stats?.processed ?? 0 })}, ${t("Skipped: {{count}} duplicates", { plurals: true, count: collectResult.stats?.skipped ?? 0 })}, ${t("Errors: {{count}}", { count: collectResult.stats?.errors ?? 0 })}`,
            duration: 4000,
          });
        }
      }

      await refreshConfigSilently();
      await refreshDashboard();
      window.dispatchEvent(new CustomEvent("configuration-saved"));
      onOpenChange(false);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const formatted = formatConnectionError(errorMessage);
      toast({
        title: formatted.title,
        description: formatted.description,
        variant: "destructive",
        duration: 10000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(nextOpen) => {
      if (!isSubmitting) {
        onOpenChange(nextOpen);
      }
    }}>
      <DialogContent className="sm:max-w-[560px]" data-screenshot-target="setup-server-modal">
        <DialogHeader>
          <DialogTitle>{t("Set up new server")}</DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2">
          <p className="text-sm text-muted-foreground">
            {t("Connect to a Duplicati server to apply the required HTTP reporting settings for duplistatus, or use it to update the configuration on an existing server.")}
          </p>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-server-select" className="flex items-center gap-2">
              <ColoredIcon icon={Server} color="blue" size="sm" />
              {t("Select Server")}
            </Label>
            <Select value={selectedServerId} onValueChange={handleServerSelect} disabled={isSubmitting}>
              <SelectTrigger id="setup-server-select">
                <SelectValue
                  placeholder={
                    isLoadingServers
                      ? t("Loading servers...")
                      : t("Choose a server or enter manually below")
                  }
                />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="new-server">{t("+ New Server")}</SelectItem>
                {isLoadingServers ? (
                  <SelectItem value="loading" disabled>{t("Loading servers...")}</SelectItem>
                ) : (
                  serverAddresses.map((server) => (
                    <SelectItem key={server.id} value={server.id}>
                      {server.alias ? `${server.alias} (${server.name})` : server.name}
                    </SelectItem>
                  ))
                )}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-hostname" className="flex items-center gap-2">
              <ColoredIcon icon={Globe} color="blue" size="sm" />
              {t("Hostname")}
            </Label>
            <Input
              id="setup-hostname"
              value={hostname}
              onChange={(event) => setHostname(event.target.value)}
              placeholder={t("name or IP")}
              disabled={isSubmitting}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-port" className="flex items-center gap-2">
              <ColoredIcon icon={Server} color="purple" size="sm" />
              {t("Port")}
            </Label>
            <Input
              id="setup-port"
              value={port}
              onChange={(event) => setPort(event.target.value)}
              placeholder="8200"
              disabled={isSubmitting}
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-password" className="flex items-center gap-2">
              <ColoredIcon icon={Lock} color="red" size="sm" />
              {t("Password")}
              {usingStoredPassword && (
                <span className="text-xs text-muted-foreground">{t("(only fill if password changed)")}</span>
              )}
            </Label>
            <TogglePasswordInput
              id="setup-password"
              value={password}
              onChange={setPassword}
              placeholder={
                usingStoredPassword
                  ? t("Leave empty to use stored password")
                  : t("Enter Duplicati password")
              }
              disabled={isSubmitting}
              showPassword={showPassword}
              onTogglePassword={() => setShowPassword(!showPassword)}
            />
            <a
              href="https://docs.duplicati.com/detailed-descriptions/duplicati-access-password"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-500 text-xs"
            >
              {t("Password missing or lost?")}
            </a>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-duplistatus-url">{t("Duplistatus URL")}</Label>
            <Input
              id="setup-duplistatus-url"
              value={duplistatusUrl}
              onChange={(event) => setDuplistatusUrl(event.target.value)}
              disabled={isSubmitting}
            />
            {requireApiKey && (
              <p className="text-xs text-muted-foreground">
                {t("API keys are required for uploads. Append ?api_key= to this URL.")}{" "}
                <Link href="/settings?tab=api-keys" className="text-blue-500">
                  {t("API Keys")}
                </Link>
              </p>
            )}
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor="setup-max-log-lines">{t("Max log lines")}</Label>
            <Input
              id="setup-max-log-lines"
              type="number"
              min={0}
              value={maxLogLines}
              onChange={(event) => setMaxLogLines(event.target.value)}
              disabled={isSubmitting}
            />
            <p className="text-xs text-muted-foreground">{t("Use 0 for unlimited log lines.")}</p>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("duplistatus also sets --send-http-log-level=Information and --allow-paths-in-log-messages=True, and chooses --send-http-json-urls or --send-http-url with JSON output for this Duplicati version.")}
          </p>
          <div className="flex items-center space-x-3 p-3 bg-muted/30 rounded-lg border border-border/50">
            <Checkbox
              id="setup-collect-now"
              checked={collectNow}
              onCheckedChange={(checked) => setCollectNow(checked === true)}
              disabled={isSubmitting}
            />
            <Label htmlFor="setup-collect-now" className="text-sm font-normal cursor-pointer">
              {t("Collect backup logs now")}
            </Label>
          </div>
        </div>
        <DialogFooter>
          <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isSubmitting}>
            {t("Cancel")}
          </Button>
          <Button type="button" variant="gradient" onClick={() => void handleSubmit()} disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                {t("Setting up...")}
              </>
            ) : (
              t("Set up server")
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
