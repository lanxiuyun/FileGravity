import * as vscode from 'vscode'
import * as fs from 'fs'
import * as path from 'path'

import { Resource } from '../provider/FavoritesProvider'

export function newFile() {
  return vscode.commands.registerCommand('favorites.newFile', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const folderPath = resource.value
    const name = await vscode.window.showInputBox({
      prompt: 'Enter file name',
      validateInput: (value) => {
        if (!value || value.trim() === '') {
          return 'File name cannot be empty'
        }
        if (value.includes('/') || value.includes('\\')) {
          return 'File name cannot contain path separators'
        }
        return null
      }
    })

    if (!name) {
      return
    }

    const filePath = path.join(folderPath, name)
    try {
      fs.writeFileSync(filePath, '')
      vscode.commands.executeCommand('favorites.refresh')
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to create file: ${error}`)
    }
  })
}
