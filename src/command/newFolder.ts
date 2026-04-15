import * as vscode from 'vscode'
import * as fs from 'fs'
import * as path from 'path'

import { Resource } from '../provider/FavoritesProvider'

export function newFolder() {
  return vscode.commands.registerCommand('favorites.newFolder', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const folderPath = resource.value
    const name = await vscode.window.showInputBox({
      prompt: 'Enter folder name',
      validateInput: (value) => {
        if (!value || value.trim() === '') {
          return 'Folder name cannot be empty'
        }
        if (value.includes('/') || value.includes('\\')) {
          return 'Folder name cannot contain path separators'
        }
        return null
      }
    })

    if (!name) {
      return
    }

    const newFolderPath = path.join(folderPath, name)
    try {
      fs.mkdirSync(newFolderPath)
      vscode.commands.executeCommand('favorites.refresh')
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to create folder: ${error}`)
    }
  })
}
