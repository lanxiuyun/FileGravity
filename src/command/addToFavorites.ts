import * as vscode from 'vscode'
import { isMultiRoots, getSingleRootPath, getCurrentResources } from '../helper/util'
import configMgr from '../helper/configMgr'
import { DEFAULT_GROUP } from '../enum'
import { ItemInSettingsJson } from '../model'

export function addToFavorites() {
  return vscode.commands.registerCommand('favorites.addToFavorites', async (fileUri?: vscode.Uri) => {
    if (!fileUri) {
      if (!vscode.window.activeTextEditor) {
        return vscode.window.showWarningMessage('You have to choose a resource first')
      }
      fileUri = vscode.window.activeTextEditor.document.uri
    }

    const fileName = fileUri.fsPath

    const previousResources = getCurrentResources()

    // Store the stringified uri for any resource that isn't a file
    const newResource =
      fileUri.scheme !== 'file'
        ? fileUri.toString()
        : isMultiRoots()
        ? fileName
        : fileName.substr(getSingleRootPath().length + 1)

    const groups = Array.from(new Set(((configMgr.get('groups') as string[]) || []).concat([DEFAULT_GROUP])))
    const currentGroup = (configMgr.get('currentGroup') as string) || DEFAULT_GROUP
    const selectedGroup =
      groups.length === 1
        ? groups[0]
        : await vscode.window.showQuickPick(groups, {
            title: 'Choose a group to add this item to',
            placeHolder: currentGroup,
          })

    if (!selectedGroup) {
      return
    }

    if (previousResources.some((r) => r.filePath === newResource && r.group === selectedGroup)) {
      return
    }

    await configMgr
      .save(
        'resources',
        previousResources.concat([
          { filePath: newResource, group: selectedGroup },
        ] as Array<ItemInSettingsJson>)
      )
      .catch(console.warn)

    if (configMgr.get('groups') == undefined || configMgr.get('groups').length == 0) {
      configMgr.save('groups', [DEFAULT_GROUP]).catch(console.warn)
    }
  })
}
