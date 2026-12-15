# Dados do gráfico {/* #chart-data */}

## Obter dados agregados do gráfico - `/api/chart-data/aggregated` {/* #get-aggregated-chart-data---apichart-dataaggregated */}
- **Endpoint**: `/api/chart-data/aggregated`
- **Método**: GET
- **Descrição**: Recupera dados agregados do gráfico com filtragem de intervalo de tempo (opcional).
- **Parâmetros de consulta**:
  - `startDate` (opcional): Data de início para filtragem (formato ISO)
  - `endDate` (opcional): Data de término para filtragem (formato ISO)
- **Resposta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respostas de erro**:
  - `400`: Data inválida
  - `500`: Erro do servidor ao buscar dados do gráfico
- **Notas**:
  - Suporta filtragem de intervalo de tempo com os parâmetros startDate e endDate
  - Quando startDate e endDate são omitidos, os últimos 3 meses são retornados (o intervalo mais amplo do gráfico do painel)
  - Valida o formato da data antes do processamento
  - Retorna dados agregados de Todos os servidores

## Obter dados do gráfico do servidor - `/api/chart-data/server/:serverId` {/* #get-server-chart-data---apichart-dataserverserverid */}
- **Endpoint**: `/api/chart-data/server/:serverId`
- **Método**: GET
- **Descrição**: Recupera dados do gráfico para um Servidor específico com filtragem de intervalo de tempo (opcional).
- **Parâmetros**:
  - `serverId`: o identificador do servidor
- **Parâmetros de consulta**:
  - `startDate` (opcional): Data de início para filtragem (formato ISO)
  - `endDate` (opcional): Data de término para filtragem (formato ISO)
- **Resposta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respostas de erro**:
  - `400`: Data inválida
  - `500`: Erro do servidor ao buscar dados do gráfico
- **Notas**:
  - Suporta filtragem de intervalo de tempo com os parâmetros startDate e endDate
  - Valida o formato da data antes do processamento
  - Retorna dados do gráfico para um servidor específico

## Obter dados do gráfico de Backup do servidor - `/api/chart-data/server/:serverId/backup/:backupName` {/* #get-server-backup-chart-data---apichart-dataserverserveridbackupbackupname */}
- **Endpoint**: `/api/chart-data/server/:serverId/backup/:backupName`
- **Método**: GET
- **Descrição**: Recupera dados do gráfico para um Servidor e Backup específicos com filtragem de intervalo de tempo (opcional).
- **Parâmetros**:
  - `serverId`: o identificador do servidor
  - `backupName`: o Nome do backup (codificado em URL)
- **Parâmetros de consulta**:
  - `startDate` (opcional): Data de início para filtragem (formato ISO)
  - `endDate` (opcional): Data de término para filtragem (formato ISO)
- **Resposta**:

  ```json
  [
    {
      "date": "20/03/2024",
      "isoDate": "2024-03-20T10:00:00Z",
      "uploadedSize": 331318892,
      "duration": 38,
      "fileCount": 249426,
      "fileSize": 113395849938,
      "storageSize": 27203688543,
      "backupVersions": 10
    }
  ]
  ```

- **Respostas de erro**:
  - `400`: Data inválida
  - `500`: Erro do servidor ao buscar dados do gráfico
- **Notas**:
  - Suporta filtragem de intervalo de tempo com os parâmetros startDate e endDate
  - Valida o formato da data antes do processamento
  - Retorna dados do gráfico para a combinação de servidor e backup específicos
  - O Nome do backup deve estar codificado em URL
