# 发布管理 {/* #release-management */}

## 版本控制（语义化版本） {/* #versioning-semantic-versioning */}

本项目遵循语义化版本 (SemVer)，格式为 `MAJOR.MINOR.PATCH`：

- **主版本号** (x.0.0)：当你进行不兼容的 API 更改时
- **次版本号** (0.x.0)：当你以向后兼容的方式添加功能时
- **修订号** (0.0.x)：当你进行向后兼容的错误修复时

## 发布前检查清单 {/* #pre-release-checklist */}

在发布新版本之前，请确保已完成以下事项：

- [ ] 全部更改已提交并推送到 `vMAJOR.MINOR.x` 分支。
- [ ] 版本号已在 `package.json` 中更新（使用 `scripts/update-version.sh` 在各文件间同步）。
- [ ] 全部测试通过（在开发模式、本地、docker 和 podman 中）。
- [ ] 启动一个带有 `pnpm docker:up` 的 Docker 容器，并运行 `scripts/compare-versions.sh` 以验证开发环境和 Docker 容器之间的版本一致性（需要 Docker 容器正在运行）。此脚本仅按主版本号比较 SQLite 版本（例如，3.45.1 和 3.51.1 被视为兼容），并精确比较 Node、npm 和 duplistatus 版本。
- [ ] 文档已更新，更新截图（使用 `pnpm take-screenshots`）
- [ ] 发布说明已在 `documentation/docs/release-notes/VERSION.md` 中准备好。
- [ ] 运行 `pnpm release:github:dry` 以从 `documentation/docs/intro.md` 刷新 `README.md`、`README_dockerhub.md` 和 `RELEASE_NOTES_github_VERSION.md`。如果 `README.md` 发生更改，请提交它，然后再次运行试运行，直到工作树保持干净。

## 发布流程概览 {/* #release-process-overview */}

推荐的发布流程使用 **GitHub Pull Requests and Releases**（见下文）。这提供了更好的可见性、审查能力，并能自动触发 Docker 镜像构建。命令行方法可作为替代方案。

## 方法 1：GitHub Pull Request 和 Release（推荐） {/* #method-1-github-pull-request-and-release-recommended */}

这是首选方法，因为它提供了更好的可追溯性并能自动触发 Docker 构建。

### 第 1 步：创建 Pull Request {/* #step-1-create-pull-request */}

1. 导航到 GitHub 上的 [duplistatus repository](https://github.com/wsj-br/duplistatus)。
2. 点击 **"Pull requests"** 选项卡。
3. 点击 **"New pull request."**
4. 将 **base branch** 设置为 `master`，并将 **compare branch** 设置为 `vMAJOR.MINOR.x`。
5. 查看更改预览以确保一切看起来正确。
6. 点击 **"Create pull request."**
7. 添加一个描述性标题（例如，“Release v1.2.0”）和总结更改的描述。
8. 再次点击 **"Create pull request"**。

### 第 2 步：合并 Pull Request {/* #step-2-merge-the-pull-request */}

审查 Pull Request 后：

1. 如果没有冲突，点击绿色的 **"Merge pull request"** 按钮。
2. 选择你的合并策略（通常为“Create a merge commit”）。
3. 确认合并。

### 第 3 步：创建 GitHub Release {/* #step-3-create-github-release */}

合并完成后，创建一个 GitHub Release：

1. 导航至 GitHub 上的 [duplistatus repository](https://github.com/wsj-br/duplistatus)。
2. 前往 **"Releases"** 部分（或点击右侧边栏中的 "Releases"）。
3. 点击 **"Draft a new release."**。
4. 在 **"Choose a tag"** 字段中，输入格式为 `vMAJOR.MINOR.PATCH` 的新版本号（例如 `v1.2.0`）。这将创建一个新标签。
5. 选择 `master` 作为目标分支。
6. 添加一个 **release title**（例如 "Release v1.2.0"）。
7. 添加一个 **description** 以记录此版本的更改。您可以：
   - 复制 `RELEASE_NOTES_github_VERSION.md` 中的内容（由 `scripts/generate-readme-from-intro.sh` 生成）
   - 或引用 `documentation/docs/release-notes/` 中的发行说明（但请注意，相对链接在 GitHub 发行版中无法使用）
8. 点击 **"Publish release."**

**What happens automatically:**
- 创建一个新的 Git 标签
- 触发 "Build and Publish Docker Image" 工作流
- 构建适用于 AMD64 和 ARM64 架构的 Docker 镜像
- 镜像将被推送到：
  - Docker Hub：`wsjbr/duplistatus:VERSION` 和 `wsjbr/duplistatus:latest`（如果是最新版本）
  - GitHub Container Registry：`ghcr.io/wsj-br/duplistatus:VERSION` 和 `ghcr.io/wsj-br/duplistatus:latest`（如果是最新版本）

## 方法 2：命令行（替代方案） {/* #method-2-command-line-alternative */}

从应发布的提交（通常是 `master`，已推送）开始，确保工作树干净且 `documentation/docs/release-notes/VERSION.md` 已就位：

```bash
pnpm release:github:dry   # regenerate README.md and GitHub notes; stop if tracked files changed
pnpm release:github       # refresh GitHub notes only, tag vVERSION at HEAD, publish the release, and deploy the docs
```

`pnpm release:github:dry` 运行 `scripts/generate-readme-from-intro.sh`。它会重写 `README.md` 和 gitignored `RELEASE_NOTES_github_VERSION.md`（用于 GitHub 发行版正文的绝对链接）。如果跟踪的文件发生更改，试运行将停止，以便您可以提交它们（通常是 `README.md` 中的版本徽章），然后再次运行试运行。

`pnpm release:github` 不会重写 `README.md`。它仅刷新 gitignored 的说明文件，在 HEAD 处标记 `vVERSION`，并发布发行版。发布将启动 Docker 镜像工作流。脚本随后在 `documentation/` 中运行 `pnpm run deploy` 以启动 **Deploy documentation** GitHub Actions 工作流，该工作流会构建 Docusaurus 站点并将其发布到 GitHub Pages。如果标签 `vVERSION` 或该 GitHub 发行版已存在，脚本将删除它们并在当前 HEAD 处重新创建标签。传递 `--verify-clean=false` 以跳过干净工作树检查。

以下步骤是手动执行的相同操作。

### 第 1 步：更新本地主分支 {/* #step-1-update-local-master-branch */}

确保您的本地 `master` 分支是最新的：

```bash
# Checkout the master branch
git checkout master

# Pull the latest changes from the remote repository
git pull origin master
```

### 第 2 步：合并开发分支 {/* #step-2-merge-development-branch */}

将 `vMAJOR.MINOR.x` 分支合并到 `master`：

```bash
# Merge the vMAJOR.MINOR.x branch into master
git merge vMAJOR.MINOR.x
```

如果存在 **merge conflicts**，请手动解决：
1. 编辑冲突文件
2. 暂存已解决的文件：`git add <file>`
3. 完成合并：`git commit`

### 第 3 步：标记发行版 {/* #step-3-tag-the-release */}

为新版本创建带注释的标签：

```bash
# Create an annotated tag for the new version
git tag -a vMAJOR.MINOR.PATCH -m "Release vMAJOR.MINOR.PATCH - Brief description"
```

`-a` 标志用于创建带注释的标签（推荐用于发行版），`-m` 标志用于添加消息。

### 第 4 步：推送到 GitHub {/* #step-4-push-to-github */}

推送更新后的 `master` 分支和新标签：

```bash
# Push the updated master branch
git push origin master

# Push the new tag
git push origin vMAJOR.MINOR.PATCH
```

或者，一次性推送所有标签：`git push --tags`

### 第 5 步：创建 GitHub Release {/* #step-5-create-github-release */}

推送标签后，创建一个 GitHub Release（参见方法 1，第 3 步）以触发 Docker 构建工作流。

## 手动构建 Docker 镜像 {/* #manual-docker-image-build */}

若要手动触发 Docker 镜像构建工作流而不创建 Release：

1. 导航至 GitHub 上的 [duplistatus 仓库](https://github.com/wsj-br/duplistatus)。
2. 点击 **"Actions"** 选项卡。
3. 选择 **"Build and Publish Docker Image"** 工作流。
4. 点击 **"Run workflow"**。
5. 选择要从中构建的分支（通常为 `master`）。
6. 再次点击 **"Run workflow"**。

**注意：** 除非工作流确定其为最新版本，否则手动构建不会自动将镜像标记为 `latest`。

## 发布文档 {/* #releasing-documentation */}

文档托管在 [GitHub Pages](https://wsj-br.github.io/duplistatus/) 上。`pnpm release:github` 会在发布 GitHub Release 后进行部署。若要在应用程序发布之间更新站点，请遵循以下步骤：

### 先决条件 {/* #prerequisites */}

1. 对 GitHub CLI (`gh auth login`) 进行身份验证，以便其可以启动工作流。
2. 在仓库 **Settings → Pages** 中，将 **Source** 设置为 **GitHub Actions**（而非 Deploy from a branch）。

### 部署文档 {/* #deploy-documentation */}

1. 导航至 `documentation` 目录：

```bash
cd documentation
```

2. 确保所有文档更改均已提交并推送到 `master`。

3. 构建并部署文档：

```bash
pnpm run deploy
```

此命令将：
- 在 `master` 上启动 **Deploy documentation** 工作流
- 在 Node 24 上构建 Docusaurus 站点
- 将其发布到 GitHub Pages，地址为 [https://wsj-br.github.io/duplistatus/](https://wsj-br.github.io/duplistatus/)

### 何时部署文档 {/* #when-to-deploy-documentation */}

部署文档更新：
- 在将文档更改合并到 `master` 后
- 发布新版本时（如果文档已更新）
- 在进行重大文档改进后

**注意：** 文档部署独立于应用程序发布。您可以在应用程序发布之间多次部署文档。

### 为 GitHub 准备发布说明 {/* #preparing-release-notes-for-github */}

`generate-readme-from-intro.sh` 脚本在运行时会自动生成 GitHub 发行说明。它会从 `documentation/docs/release-notes/VERSION.md` 读取发行说明（其中 VERSION 从 `package.json` 中提取），并在项目根目录中创建 `RELEASE_NOTES_github_VERSION.md`。

**示例：**

```bash
# This will generate README.md, README_dockerhub.md, and RELEASE_NOTES_github_VERSION.md
./scripts/generate-readme-from-intro.sh
```

生成的发行说明文件可以直接复制并粘贴到 GitHub 发行说明中。所有链接和图像都将在 GitHub 发行上下文中正常工作。

**注意：** 生成的文件是临时的，可以在创建 GitHub 发行版后删除。如果您不想提交这些文件，建议将 `RELEASE_NOTES_github_*.md` 添加到 `.gitignore` 中。

### 更新 README.md {/* #update-readmemd */}

如果您对 `documentation/docs/intro.md` 进行了更改，请重新生成存储库的 `README.md`。在 GitHub 发行之前，`pnpm release:github:dry` 会运行相同的脚本并重写 `RELEASE_NOTES_github_VERSION.md`：

```bash
./scripts/generate-readme-from-intro.sh
# or, as the release preflight:
pnpm release:github:dry
```

此脚本：
- 从 `package.json` 中提取版本
- 从 `documentation/docs/intro.md` 生成 `README.md`（将 Docusaurus 提示转换为 GitHub 风格的提醒，转换链接和图像）
- 为 Docker Hub 创建 `README_dockerhub.md`（使用 Docker Hub 兼容的格式）
- 从 `documentation/docs/release-notes/VERSION.md` 生成 `RELEASE_NOTES_github_VERSION.md`（将链接和图像转换为绝对 URL）
- 使用 `doctoc` 更新目录

提交并推送更新后的 `README.md` 以及您的发行版。
