import * as vscode from 'vscode'

import { Resource } from '../provider/FavoritesProvider'

export function cut() {
  return vscode.commands.registerCommand('favorites.cut', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const uri = resource.resourceUri
    await vscode.commands.executeCommand('copyFilePath', uri)
    
    // Set cut state (this is handled by VS Code's built-in cut command)
    const document = await vscode.workspace.openTextDocument(uri)
    await vscode.commands.executeCommand('editor.action.clipboardCutAction')
  })
}

export function copy() {
  return vscode.commands.registerCommand('favorites.copy', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const uri = resource.resourceUri
    await vscode.commands.executeCommand('copyFilePath', uri)
  })
}

export function copyPath() {
  return vscode.commands.registerCommand('favorites.copyPath', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const fsPath = resource.resourceUri.fsPath
    await vscode.env.clipboard.writeText(fsPath)
  })
}

export function copyRelativePath() {
  return vscode.commands.registerCommand('favorites.copyRelativePath', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const fsPath = resource.resourceUri.fsPath
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(resource.resourceUri)
    
    if (workspaceFolder) {
      const relativePath = vscode.workspace.asRelativePath(resource.resourceUri, false)
      await vscode.env.clipboard.writeText(relativePath)
    } else {
      // No workspace, use full path
      await vscode.env.clipboard.writeText(fsPath)
    }
  })
}
