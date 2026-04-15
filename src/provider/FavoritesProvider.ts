import * as vscode from 'vscode'
import * as fs from 'fs'
import * as path from 'path'
import * as os from 'os'

import { getCurrentResources, isMultiRoots, pathResolve } from '../helper/util'
import configMgr from '../helper/configMgr'
import { DEFAULT_GROUP, FileStat } from '../enum'
import { Item, ItemInSettingsJson } from '../model'

export class FavoritesProvider implements vscode.TreeDataProvider<Resource>, vscode.TreeDragAndDropController<Resource> {
  // Drag and drop configuration
  dropMimeTypes = ['text/uri-list']
  dragMimeTypes = ['text/uri-list']

  private _onDidChangeTreeData = new vscode.EventEmitter<Resource | void>()
  readonly onDidChangeTreeData: vscode.Event<Resource | void> = this._onDidChangeTreeData.event

  // Use for detecting doubleclick
  public lastOpened: { uri: vscode.Uri; date: Date }

  refresh(): void {
    this._onDidChangeTreeData.fire()
  }

  getTreeItem(element: Resource): vscode.TreeItem {
    if (element.isGroup) {
      element.iconPath = new vscode.ThemeIcon('folder-library')
    }
    return element
  }

  getChildren(element?: Resource): Thenable<Resource[]> {
    return this.getSortedFavoriteResources().then((resources) => {
      const allGroups = (vscode.workspace.getConfiguration('favorites').get('groups') as string[]) || [DEFAULT_GROUP]

      // Root level: show all groups as folders
      if (!element) {
        return allGroups.map(groupName => {
          return new Resource(
            groupName,
            vscode.TreeItemCollapsibleState.Collapsed,
            groupName,
            'group',
            undefined,
            undefined,
            true
          )
        })
      }

      // If element is a group folder, show favorites in that group
      if (element.isGroup) {
        const groupName = element.value
        if (!resources || !resources.length) {
          return []
        }
        return Promise.all(resources.map((r) => this.getResourceStat(r)))
          .then((data: Array<Item>) => {
            return data.filter((i) => i.stat !== FileStat.NEITHER)
          })
          .then((data: Array<Item>) => {
            return data.filter((i) => i.group === groupName)
          })
          .then((data: Array<Item>) => this.data2Resource(data, 'resource'))
      }

      // Otherwise, show children of the resource (original behavior)
      const currentGroup = (configMgr.get('currentGroup') as string) || DEFAULT_GROUP
      return this.getChildrenResources({ filePath: element.value, group: currentGroup })
    })
  }

  private getChildrenResources(item: ItemInSettingsJson): Thenable<Array<Resource>> {
    const sort = <string>vscode.workspace.getConfiguration('favorites').get('sortOrder')

    if (item.filePath.match(/^[A-Za-z][A-Za-z0-9+-.]*:\/\//)) {
      // filePath is a uri string
      const uri = vscode.Uri.parse(item.filePath)
      return vscode.workspace.fs
        .readDirectory(uri)
        .then((entries) =>
          this.sortResources(
            entries.map((e) => ({ filePath: vscode.Uri.joinPath(uri, e[0]).toString(), group: '' })),
            sort === 'MANUAL' ? 'ASC' : sort
          )
        )
        .then((items) => this.data2Resource(items, 'resourceChild'))
    }

    // Not a uri string
    return new Promise<Array<Resource>>((resolve, reject) => {
      fs.readdir(pathResolve(item.filePath), (err, files) => {
        if (err) {
          return resolve([])
        }

        this.sortResources(
          files.map((f) => ({ filePath: path.join(item.filePath, f), group: '' })),
          sort === 'MANUAL' ? 'ASC' : sort
        )
          .then((data) => this.data2Resource(data, 'resourceChild'))
          .then(resolve)
      })
    })
  }

  private getSortedFavoriteResources(): Thenable<Array<ItemInSettingsJson>> {
    const resources = getCurrentResources()
    const sort = <string>vscode.workspace.getConfiguration('favorites').get('sortOrder')

    if (sort === 'MANUAL') {
      return Promise.resolve(resources)
    }

    return this.sortResources(
      resources.map((item) => item),
      sort
    ).then((res) => res.map((r) => ({ filePath: r.filePath, group: r.group })))
  }

  private sortResources(resources: Array<ItemInSettingsJson>, sort: string): Thenable<Array<Item>> {
    return Promise.all(resources.map((r) => this.getResourceStat(r))).then((resourceStats) => {
      const isAsc = sort === 'ASC'
      resourceStats.sort(function (a, b) {
        const aName = path.basename(a.filePath)
        const bName = path.basename(b.filePath)
        const aStat = a.stat
        const bStat = b.stat

        if (aStat === FileStat.DIRECTORY && bStat === FileStat.FILE) {
          return -1
        }
        if (aStat === FileStat.FILE && bStat === FileStat.DIRECTORY) {
          return 1
        }

        if (aName < bName) {
          return isAsc ? -1 : 1
        }
        return aName === bName ? 0 : isAsc ? 1 : -1
      })
      return resourceStats
    })
  }

  private getResourceStat(item: ItemInSettingsJson): Thenable<Item> {
    return new Promise((resolve) => {
      if (item.filePath.match(/^[A-Za-z][A-Za-z0-9+-.]*:\/\//)) {
        // filePath is a uri string
        const uri = vscode.Uri.parse(item.filePath)
        resolve(
          vscode.workspace.fs.stat(uri).then((fileStat) => {
            if (fileStat.type === vscode.FileType.File) {
              return {
                filePath: item.filePath,
                stat: FileStat.FILE,
                uri,
                group: item.group,
              }
            }
            if (fileStat.type === vscode.FileType.Directory) {
              return {
                filePath: item.filePath,
                stat: FileStat.DIRECTORY,
                uri,
                group: item.group,
              }
            }
            return {
              filePath: item.filePath,
              stat: FileStat.NEITHER,
              uri,
              group: item.group,
            }
          })
        )
      } else {
        // filePath is a file path
        fs.stat(pathResolve(item.filePath), (err, stat: fs.Stats) => {
          if (err) {
            return resolve({
              filePath: item.filePath,
              stat: FileStat.NEITHER,
              group: item.group,
            })
          }
          if (stat.isDirectory()) {
            return resolve({
              filePath: item.filePath,
              stat: FileStat.DIRECTORY,
              group: item.group,
            })
          }
          if (stat.isFile()) {
            return resolve({
              filePath: item.filePath,
              stat: FileStat.FILE,
              group: item.group,
            })
          }
          return resolve({
            filePath: item.filePath,
            stat: FileStat.NEITHER,
            group: item.group,
          })
        })
      }
    })
  }

  private data2Resource(data: Array<Item>, contextValue: string): Array<Resource> {
    const enablePreview = <boolean>vscode.workspace.getConfiguration('workbench.editor').get('enablePreview')

    // contextValue set on Resource gets a 'uri.' prefix if the favorite is specified as a uri,
    //   and a '.dir' suffix if it represents a directory rather than a file.
    // The when-clauses on our contributions to the 'view/item/context' menu use these modifiers
    //   to be smarter about which commands to offer.

    return data.map((i) => {
      if (!i.uri) {
        let uri = vscode.Uri.parse(`file://${pathResolve(i.filePath)}`)
        if (os.platform().startsWith('win')) {
          uri = vscode.Uri.parse(`file:///${pathResolve(i.filePath)}`.replace(/\\/g, '/'))
        }
        if (i.stat === FileStat.DIRECTORY) {
          return new Resource(
            path.basename(i.filePath),
            vscode.TreeItemCollapsibleState.Collapsed,
            i.filePath,
            contextValue + '.dir',
            undefined,
            uri
          )
        }

        return new Resource(
          path.basename(i.filePath),
          vscode.TreeItemCollapsibleState.None,
          i.filePath,
          contextValue,
          {
            command: 'favorites.open',
            title: '',
            arguments: [uri],
          },
          uri
        )
      } else {
        if (i.stat === FileStat.DIRECTORY) {
          return new Resource(
            path.basename(i.filePath),
            vscode.TreeItemCollapsibleState.Collapsed,
            i.filePath,
            'uri.' + contextValue + '.dir',
            undefined,
            i.uri
          )
        }
        return new Resource(
          path.basename(i.filePath),
          vscode.TreeItemCollapsibleState.None,
          i.filePath,
          'uri.' + contextValue,
          {
            command: 'favorites.open',
            title: '',
            arguments: [i.uri],
          },
          i.uri
        )
      }
    })
  }

  // ===== Drag and Drop =====

  /** Provide data when dragging items from the tree */
  async provideDragItems(resource: Resource): Promise<vscode.DataTransferItem[]> {
    const uri = resource.resourceUri
    const item = new vscode.DataTransferItem(uri)
    return [item]
  }

  /** Handle drop from external sources (e.g., from Explorer) */
  async handleDrop(target: Resource, sources: vscode.DataTransfer, token: vscode.CancellationToken): Promise<void> {
    const uris = await this.getDroppedUris(sources)
    if (!uris || uris.length === 0) {
      return
    }

    for (const uri of uris) {
      // Open the dropped file/folder in the editor
      await vscode.commands.executeCommand('vscode.open', uri)
    }
  }

  /** Extract URIs from drop data */
  private async getDroppedUris(sources: vscode.DataTransfer): Promise<vscode.Uri[]> {
    const items: vscode.Uri[] = []

    for (const [mimeType, value] of sources) {
      if (mimeType === 'text/uri-list') {
        const text = await value.asString()
        const lines = text.split('\n')
        for (const line of lines) {
          const trimmed = line.trim()
          if (trimmed && !trimmed.startsWith('#')) {
            try {
              items.push(vscode.Uri.parse(trimmed))
            } catch {
              // Invalid URI, skip
            }
          }
        }
      }
    }

    return items
  }
}

export class Resource extends vscode.TreeItem {
  public resourceUri: vscode.Uri
  public isGroup: boolean = false
  public groupName: string = ''

  constructor(
    public label: string,
    public collapsibleState: vscode.TreeItemCollapsibleState,
    public value: string,
    public contextValue: string,
    public command?: vscode.Command,
    public uri?: vscode.Uri,
    isGroup: boolean = false
  ) {
    super(label, collapsibleState)

    this.isGroup = isGroup
    this.groupName = isGroup ? value : ''
    this.resourceUri = uri ? uri : vscode.Uri.file(value)
    this.tooltip = value
  }
}
