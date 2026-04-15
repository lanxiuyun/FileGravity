// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode'
import { FavoritesProvider } from './provider/FavoritesProvider'
import configMgr from './helper/configMgr'

import {
  addToFavorites,
  addNewGroup,
  deleteFavorite,
  refresh,
  toggleSort,
  changeGroup,
  revealInOS_mac,
  revealInOS_windows,
  revealInOS_other,
  open,
  newFile,
  newFolder,
  cut,
  copy,
  copyPath,
  copyRelativePath,
  openInTerminal,
  revealInExplorer,
  revealInFinder,
  rename,
  deleteResource,
} from './command'

// this method is called when your extension is activated
// your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {
  // Use the console to output diagnostic information (console.log) and errors (console.error)
  // This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "FileGravity" is now active!')

  vscode.commands.executeCommand('setContext', 'ext:allFavoriteViews', ['favorites', 'favorites-full-view'])

  configMgr.onConfigChange(() => {
    favoritesProvider.refresh()
  })

  const favoritesProvider = new FavoritesProvider()

  // Create TreeView with drag and drop support
  vscode.window.createTreeView('favorites', {
    treeDataProvider: favoritesProvider,
    showCollapseAll: true,
    dragAndDropController: favoritesProvider,
  })
  const tree = vscode.window.createTreeView('favorites-full-view', {
    treeDataProvider: favoritesProvider,
    showCollapseAll: true,
    dragAndDropController: favoritesProvider,
  })

  const currentGroup = configMgr.get('currentGroup')
  tree.message = `Current Group: ${currentGroup}`

  vscode.workspace.onDidChangeConfiguration(
    () => {
      const currentGroup = configMgr.get('currentGroup')
      tree.message = `Current Group: ${currentGroup}`
      favoritesProvider.refresh()
    },
    this,
    context.subscriptions
  )

  context.subscriptions.push(addToFavorites())
  context.subscriptions.push(deleteFavorite())
  context.subscriptions.push(revealInOS_mac())
  context.subscriptions.push(revealInOS_windows())
  context.subscriptions.push(revealInOS_other())
  context.subscriptions.push(open(favoritesProvider))
  context.subscriptions.push(refresh(favoritesProvider))
  context.subscriptions.push(toggleSort(favoritesProvider))
  context.subscriptions.push(changeGroup(favoritesProvider))
  context.subscriptions.push(addNewGroup(favoritesProvider))
  context.subscriptions.push(newFile())
  context.subscriptions.push(newFolder())
  context.subscriptions.push(cut())
  context.subscriptions.push(copy())
  context.subscriptions.push(copyPath())
  context.subscriptions.push(copyRelativePath())
  context.subscriptions.push(openInTerminal())
  context.subscriptions.push(revealInExplorer())
  context.subscriptions.push(revealInFinder())
  context.subscriptions.push(rename())
  context.subscriptions.push(deleteResource())
}

// this method is called when your extension is deactivated
export function deactivate() {}
