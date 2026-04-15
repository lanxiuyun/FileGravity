import * as vscode from 'vscode'

import { Resource } from '../provider/FavoritesProvider'

export function openInTerminal() {
  return vscode.commands.registerCommand('favorites.openInTerminal', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const uri = resource.resourceUri
    const terminal = vscode.window.createTerminal({
      cwd: uri.fsPath
    })
    terminal.show()
  })
}
