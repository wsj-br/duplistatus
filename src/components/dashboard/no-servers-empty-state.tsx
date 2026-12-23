"use client";

import Link from "next/link";
import { useTranslation } from "react-i18next";
import { Download, HardDrive, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ColoredIcon } from "@/components/ui/colored-icon";

interface NoServersEmptyStateProps {
  variant?: "card" | "plain";
}

export function NoServersEmptyState({ variant = "plain" }: NoServersEmptyStateProps) {
  const { t } = useTranslation();

  const content = (
    <div className="text-center space-y-3">
      {variant === "card" ? (
        <ColoredIcon icon={HardDrive} color="gray" size="lg" className="h-16 w-16 mx-auto" />
      ) : (
        <HardDrive className="h-12 w-12 text-muted-foreground mx-auto" />
      )}
      <div className="space-y-2">
        <h3 className="text-lg font-semibold text-muted-foreground">{t("No servers found")}</h3>
        <p className="text-sm text-muted-foreground">
          {t("Open Settings, go to Servers, and click Set up new server to configure Duplicati automatically.")}
        </p>
        <p className="text-sm text-muted-foreground">
          {t("You can also collect data for your first server by clicking on")}{" "}
          <span className="inline-flex items-center">
            {variant === "card" ? (
              <ColoredIcon icon={Download} color="blue" size="sm" className="mx-1" />
            ) : (
              <Download className="inline w-4 h-4 mx-1" aria-label={t("Download")} />
            )}
          </span>{" "}
          {t("(Collect backups logs)")} {t("in the toolbar.")}
        </p>
      </div>
      <Button type="button" variant="outline" asChild>
        <Link href="/settings?tab=server">
          <Settings className="h-4 w-4" />
          {t("Open server settings")}
        </Link>
      </Button>
    </div>
  );

  if (variant === "card") {
    return (
      <div className="flex items-center justify-center p-8">
        <Card variant="modern" className="max-w-md">
          <CardContent className="text-center space-y-4 py-8">
            {content}
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center p-8">
      {content}
    </div>
  );
}
