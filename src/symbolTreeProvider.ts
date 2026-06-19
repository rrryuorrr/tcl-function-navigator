import * as path from "node:path";
import * as vscode from "vscode";
import { TclSymbolItem } from "./symbolItem";
import { parseTclSymbols } from "./tclParser";

type TreeEntry = TclSymbolItem | vscode.TreeItem;

export class TclSymbolTreeProvider
  implements vscode.TreeDataProvider<TreeEntry>
{
  private readonly treeChanged = new vscode.EventEmitter<TreeEntry | undefined>();
  private items: TclSymbolItem[] = [];
  private stateMessage = "No Tcl file active";

  public readonly onDidChangeTreeData = this.treeChanged.event;

  public getTreeItem(element: TreeEntry): vscode.TreeItem {
    return element;
  }

  public getChildren(): TreeEntry[] {
    return this.items.length > 0
      ? this.items
      : [this.createMessageItem(this.stateMessage)];
  }

  public refresh(editor = vscode.window.activeTextEditor): void {
    if (!editor || !isTclDocument(editor.document)) {
      this.items = [];
      this.stateMessage = "No Tcl file active";
      this.treeChanged.fire(undefined);
      return;
    }

    try {
      const symbols = parseTclSymbols(editor.document.getText());
      this.items = symbols.map((symbol) => {
        const line = editor.document.lineAt(symbol.line);
        const selectionRange = new vscode.Range(
          symbol.line,
          symbol.character,
          symbol.line,
          symbol.character + symbol.name.length
        );

        return new TclSymbolItem(
          symbol,
          editor.document.uri,
          line.range,
          selectionRange
        );
      });
      this.stateMessage = "No Tcl proc found";
    } catch (error) {
      console.error("Tcl Function Navigator: failed to parse Tcl file", error);
      this.items = [];
      this.stateMessage = "Failed to parse Tcl file";
    }

    this.treeChanged.fire(undefined);
  }

  private createMessageItem(message: string): vscode.TreeItem {
    const item = new vscode.TreeItem(
      message,
      vscode.TreeItemCollapsibleState.None
    );
    item.iconPath = new vscode.ThemeIcon("info");
    item.tooltip = message;
    return item;
  }
}

export function isTclDocument(document: vscode.TextDocument): boolean {
  if (document.languageId === "tcl") {
    return true;
  }

  const extension = path.extname(document.uri.fsPath).toLowerCase();
  if (extension === ".tcl") {
    return true;
  }

  const configuredExtensions = vscode.workspace
    .getConfiguration("tclFunctionNavigator")
    .get<string[]>("extraFileExtensions", [".sdc", ".xdc", ".do", ".cmd"]);

  return configuredExtensions.some(
    (configuredExtension) =>
      normalizeExtension(configuredExtension) === extension
  );
}

function normalizeExtension(extension: string): string {
  const normalized = extension.trim().toLowerCase();
  return normalized.startsWith(".") ? normalized : `.${normalized}`;
}
