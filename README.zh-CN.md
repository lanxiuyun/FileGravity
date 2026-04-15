# FileGravity

<img src="./images/icon-rounded.png" alt="FileGravity 图标" width="160" />

English: [README.md](./README.md)

## 为什么选择 FileGravity？

“不再迷失在成百上千的文件树中。”

在处理大型项目时，我们真正会频繁操作的，往往只是少数几个核心文件。FileGravity 是一款面向高效开发工作流的 VS Code 导航增强扩展，它允许你跨越复杂的目录层级，将分散的项目资源收藏到独立的侧边栏视图中，不再受物理路径限制。

![](./images/preview.gif)

## 核心亮点

- 跨目录聚合：一键将深层文件或文件夹加入工作视图，打破物理路径限制
- 逻辑分组：支持自定义 group 管理，按模块、任务流或个人习惯组织工作区
- 深度集成：可直接在侧边栏执行新建、重命名、复制路径、终端打开等操作
- 配置灵活：兼容现有 `favorites.*` 配置逻辑，并支持将数据独立保存到 `.vscfavoriterc`

## 当前行为

- 资源管理器右键菜单提供 `Add to FileGravity`
- 执行添加后，会先弹出选择框，让你选择目标 group
- 独立侧边栏视图标题为 `FileGravity`
- 顶部视图操作当前保留 `Refresh` 和 `Create New Group`
- `Change Current Group` 与 `Toggle Sort` 已不再显示为顶部快捷入口

## 安装

在 VS Code 中打开 Quick Open，执行：

```text
ext install lanxiuyun.file-gravity
```

也可以通过 `Extensions: Install from VSIX...` 安装本地打包生成的 `.vsix` 文件。

## 使用方法

### 添加条目

1. 在资源管理器中右键文件或文件夹
2. 选择 `Add to FileGravity`
3. 在弹出的选择框中选择目标 group

### 管理条目

在 `FileGravity` 视图中，你可以：

- 在目录条目下新建文件或文件夹
- 复制路径
- 在终端或系统资源管理器中打开所在位置
- 重命名文件或文件夹
- 删除文件或文件夹
- 仅从 FileGravity 中移除条目，而不删除实际文件

## 配置

为了兼容现有实现，扩展仍沿用 `favorites.*` 配置键：

```json
{
  "favorites.resources": [],
  "favorites.sortOrder": "ASC",
  "favorites.saveSeparated": false,
  "favorites.groups": ["Default"],
  "favorites.currentGroup": "Default"
}
```

## 开发

### 安装依赖

```powershell
cmd /c npm install
```

### 构建

```powershell
cmd /c npm run build
```

### 打包 VSIX

```powershell
cmd /c npm run pk
```

生成的 `.vsix` 文件会输出到仓库根目录。

## 版本

当前扩展版本：`26.4.14`

## 致谢

本仓库是在 favorites 类扩展生态基础上 fork 并继续定制的版本。感谢原始上游项目及贡献者提供的基础实现，特别致谢 [leftstick/vscode-favorites](https://github.com/leftstick/vscode-favorites)。

## 许可证

[GPL v3](https://raw.githubusercontent.com/lanxiuyun/FileGravity/master/LICENSE)
