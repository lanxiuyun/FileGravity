import * as vscode from 'vscode'

import { Resource } from '../provider/FavoritesProvider'

export function revealInExplorer() {
  return vscode.commands.registerCommand('favorites.revealInExplorer', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const uri = resource.resourceUri
    await vscode.commands.executeCommand('revealFileInOS', uri)
  })
}

export function revealInFinder() {
  return vscode.commands.registerCommand('favorites.revealInFinder', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const uri = resource.resourceUri
    await vscode.commands.executeCommand('revealFileInOS', uri)
  })
}
