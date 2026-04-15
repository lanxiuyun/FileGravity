import * as vscode from 'vscode'
import * as fs from 'fs'
import * as path from 'path'

import { Resource } from '../provider/FavoritesProvider'
import configMgr from '../helper/configMgr'
import { getCurrentResources, pathResolve } from '../helper/util'

export function rename() {
  return vscode.commands.registerCommand('favorites.rename', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const oldPath = resource.value
    const oldName = path.basename(oldPath)
    
    const newName = await vscode.window.showInputBox({
      prompt: 'Enter new name',
      value: oldName,
      validateInput: (value) => {
        if (!value || value.trim() === '') {
          return 'Name cannot be empty'
        }
        if (value.includes('/') || value.includes('\\')) {
          return 'Name cannot contain path separators'
        }
        return null
      }
    })

    if (!newName || newName === oldName) {
      return
    }

    const newPath = path.join(path.dirname(oldPath), newName)
    
    try {
      fs.renameSync(oldPath, newPath)
      
      // Update favorites config
      const resources = getCurrentResources()
      const updatedResources = resources.map(r => {
        if (r.filePath === oldPath || pathResolve(r.filePath) === oldPath) {
          return { ...r, filePath: newPath }
        }
        return r
      })
      configMgr.save('resources', updatedResources).catch(console.warn)
      
      vscode.commands.executeCommand('favorites.refresh')
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to rename: ${error}`)
    }
  })
}

export function deleteResource() {
  return vscode.commands.registerCommand('favorites.delete', async (resource: Resource) => {
    if (!resource) {
      return
    }

    const fsPath = resource.value
    const name = path.basename(fsPath)
    
    const answer = await vscode.window.showWarningMessage(
      `Are you sure you want to delete "${name}"?`,
      { modal: true },
      'Delete'
    )

    if (answer !== 'Delete') {
      return
    }

    try {
      const stat = fs.statSync(fsPath)
      if (stat.isDirectory()) {
        fs.rmSync(fsPath, { recursive: true })
      } else {
        fs.unlinkSync(fsPath)
      }
      
      // Remove from favorites
      const resources = getCurrentResources()
      const currentGroup = configMgr.get('currentGroup')
      const updatedResources = resources.filter(r => {
        if (r.filePath === fsPath || pathResolve(r.filePath) === fsPath) {
          return r.group !== currentGroup
        }
        return true
      })
      configMgr.save('resources', updatedResources).catch(console.warn)
      
      vscode.commands.executeCommand('favorites.refresh')
    } catch (error) {
      vscode.window.showErrorMessage(`Failed to delete: ${error}`)
    }
  })
}
