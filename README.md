
![duplistatus](documentation/static/img/duplistatus_banner.png)

# duplistatus -  Monitor Multiple [Duplicati's](https://github.com/duplicati/duplicati) Servers

![version](https://img.shields.io/badge/version-1.6.0-blue)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?logo=github)](https://github.com/wsj-br/duplistatus)

<br/>

This web application monitors and visualises backup operations from [Duplicati](https://github.com/duplicati/duplicati). **duplistatus** provides a comprehensive dashboard to track backup statuses, notify overdue backups, job history,
metrics, and performance across multiple servers.

Easy to deploy with Docker, Podman, or Portainer and available in 7 languages (English, German, French, Spanish, Portuguese, Hindi, and Simplified Chinese), with full documentation in each language.

[More information](https://wsj-br.github.io/duplistatus)        |
[Mehr informationen](https://wsj-br.github.io/duplistatus/de/)  | 
[Plus d'informations](https://wsj-br.github.io/duplistatus/fr/) | 
[Más información](https://wsj-br.github.io/duplistatus/es/)     |
[Mais informações](https://wsj-br.github.io/duplistatus/pt-BR/) |
[Adhik jaankari](https://wsj-br.github.io/duplistatus/hi/) |
[更多信息](https://wsj-br.github.io/duplistatus/zh-Hans/)

[Install guide](https://wsj-br.github.io/duplistatus/installation)        |
[Installationsleitfaden](https://wsj-br.github.io/duplistatus/de/installation)  | 
[Guide d'Installation](https://wsj-br.github.io/duplistatus/fr/installation) | 
[Guía de Instalación](https://wsj-br.github.io/duplistatus/es/installation)     |
[Guia de Instalação](https://wsj-br.github.io/duplistatus/pt-BR/installation) |
[Sthaapana gaaid](https://wsj-br.github.io/duplistatus/hi/installation) |
[安装指南](https://wsj-br.github.io/duplistatus/zh-Hans/installation)


<br/>

<!-- START doctoc generated TOC please keep comment here to allow auto update -->
<!-- DON'T EDIT THIS SECTION, INSTEAD RE-RUN doctoc TO UPDATE -->

- [Features](#features)
- [Installation](#installation)
- [Duplicati Servers Configuration (Required)](#duplicati-servers-configuration-required)
- [User Guide](#user-guide)
- [Screenshots](#screenshots)
  - [Dashboard](#dashboard)
  - [Backup History](#backup-history)
  - [Backup Details](#backup-details)
  - [Overdue Backups](#overdue-backups)
  - [Overdue notifications on your phone](#overdue-notifications-on-your-phone)
- [API Reference](#api-reference)
- [Development](#development)
- [Credits](#credits)
- [Migration Information](#migration-information)
- [License](#license)

<!-- END doctoc generated TOC please keep comment here to allow auto update -->

<br/>

## Features

- **Quick Setup**: Simple containerised deployment, with images available on Docker Hub and GitHub.
- **Unified Dashboard**: View backup status, history, Duplicati version, and details for all servers in one place.
- **Server Groups**: Put each server in one named group or leave it ungrouped. Filter the dashboard, give a user account or a new API key access to one group, and set separate recipients for group backup alerts and Daily Summaries.
- **Backup Monitoring**: Automated checking and alerting for overdue scheduled backups.
- **Data Visualisation & Logs**: Charts and logs from incoming Duplicati reports, with on-demand collection of historical logs.
- **Notifications & Alerts**: Integrated NTFY and SMTP email support for backup alerts, including overdue backup notifications.
- **User Management**: Login with Admin and User roles, configurable password policies, account lockout, and user administration.
- **Security Configuration**: Optional extra protection, API keys for Duplicati uploads and Homepage widgets (with upload size and rate limits), independent IP allowlists for the admin interface and the external APIs, anti-spoofing protection, and HTTPS reverse-proxy guidance.
- **Audit Logging**: Review recorded events such as sign-ins, configuration changes, and notification deliveries, with filtering, export, and configurable retention.
- **Application Logs Viewer**: Admin-only interface to view, search, and export application logs directly from the web interface with real-time monitoring capabilities.
- **Multi-language Support**: Interface and documentation available in English, French, German, Spanish, Brazilian Portuguese, Hindi and Simplified Chinese.


## Installation

The application can be deployed using Docker, Portainer Stacks, or Podman. 
See details in the [Installation Guide](https://wsj-br.github.io/duplistatus/installation).


- If you are upgrading from an earlier version, your database will be automatically
  [migrated](https://wsj-br.github.io/duplistatus/migration/version_upgrade) to the new schema during the upgrade process.

- When using Podman (either as a standalone container or within a pod), and if you require custom DNS settings 
(such as for Tailscale MagicDNS, corporate networks, or other custom DNS configurations), you can manually 
specify DNS servers and search domains. See the installation guide for further details.

## Duplicati Servers Configuration (Required)

Once your **duplistatus** server is up and running, administrators can connect each Duplicati server from [Set up new server](https://wsj-br.github.io/duplistatus/user-guide/settings/server-settings). You can also configure Duplicati yourself, as outlined in the [Duplicati Configuration](https://wsj-br.github.io/duplistatus/installation/duplicati-server-configuration) section of the Installation Guide. Without this configuration, the dashboard will not receive backup data from your Duplicati servers.

## User Guide

See the [User Guide](https://wsj-br.github.io/duplistatus/user-guide/overview) for detailed instructions on how to configure and use **duplistatus**, including initial setup, feature configuration, and troubleshooting.

## Screenshots

### Dashboard

![dashboard](documentation/static/assets/screen-main-dashboard-card-mode.png)

### Backup History

![server-detail](documentation/static/assets/screen-server-backup-list.png)

### Backup Details

![backup-detail](documentation/static/assets/screen-backup-detail.png)

### Overdue Backups

![overdue backups](documentation/static/assets/screen-overdue-backup-hover-card.png)

### Overdue notifications on your phone

![ntfy overdue message](documentation/static/img/screen-overdue-notification.png)

## API Reference

See the [API Endpoints Documentation](https://wsj-br.github.io/duplistatus/api-reference/overview) for details about available endpoints, request/response formats, and examples.

## Development

For instructions on downloading, changing, or running the code, see [Development Setup](https://wsj-br.github.io/duplistatus/development/setup).

This project was mainly built with AI help. To learn how, see [How I Build this Application using AI tools](https://wsj-br.github.io/duplistatus/development/how-i-build-with-ai).

## Credits

- First and foremost, thanks to Kenneth Skovhede for creating Duplicati—this amazing backup tool. Thanks also to all the contributors.

  💙 If you find [Duplicati](https://www.duplicati.com) useful, please consider supporting the developer. More details are available on their website or GitHub page.

- API Keys and IP Allowlists idea/implementation by `henmohr`  in issue [#79](https://github.com/wsj-br/duplistatus/issues/79)
- Duplicati SVG icon from https://dashboardicons.com/icons/duplicati
- ntfy SVG icon from https://dashboardicons.com/icons/ntfy
- GitHub SVG icon from https://github.com/logos

> [!NOTE]
>  All product names, logos and trademarks are the property of their respective owners. Icons and names are used for identification purposes only and do not imply endorsement.



<br/>

## Migration Information

If you are upgrading from an earlier version, your database will be automatically migrated to the new schema during the upgrade process.

For detailed migration information, including migration steps, monitoring, and rollback procedures, please refer to the [Migration Documentation](https://wsj-br.github.io/duplistatus/migration/version_upgrade) in the Docusaurus documentation.

<br/>


## License

The project is licensed under the [Apache License 2.0](https://wsj-br.github.io/duplistatus/LICENSE).   

**Copyright © 2026 Waldemar Scudeller Jr.**

<small>

> **Note on UI and documentation translations:** All interface and documentation languages except English (UK) were translated with AI using [ai-i18n-tools](https://wsj-br.github.io/ai-i18n-tools/); the wording may be imprecise or contain errors.

</small>
