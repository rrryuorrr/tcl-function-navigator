import * as path from "node:path";
import * as vscode from "vscode";
import { ParsedTclSymbol } from "./tclParser";

export class TclSymbolItem extends vscode.TreeItem {
  public constructor(
    public readonly symbol: ParsedTclSymbol,
    public readonly uri: vscode.Uri,
    public readonly symbolRange: vscode.Range,
    public readonly selectionRange: vscode.Range
  ) {
    super(`proc ${symbol.name}`, vscode.TreeItemCollapsibleState.None);

    this.description = symbol.signature;
    this.tooltip = new vscode.MarkdownString(
      `**proc ${symbol.name}**  \n${path.basename(uri.fsPath)}:${symbol.line + 1}` +
        (symbol.signature ? `  \n引数: \`${symbol.signature}\`` : "")
    );
    this.iconPath = new vscode.ThemeIcon("symbol-method");
    this.contextValue = "tclFunctionNavigator.proc";
    this.command = {
      command: "tclFunctionNavigator.revealSymbol",
      title: "procへ移動",
      arguments: [uri, symbolRange, selectionRange]
    };
  }
}
