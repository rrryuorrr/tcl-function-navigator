import * as vscode from "vscode";
import {
  isTclDocument,
  TclSymbolTreeProvider
} from "./symbolTreeProvider";

export function activate(context: vscode.ExtensionContext): void {
  const provider = new TclSymbolTreeProvider();
  let refreshTimer: NodeJS.Timeout | undefined;

  const scheduleRefresh = (): void => {
    if (refreshTimer) {
      clearTimeout(refreshTimer);
    }

    const delay = vscode.workspace
      .getConfiguration("tclFunctionNavigator")
      .get<number>("refreshDebounceMs", 400);

    refreshTimer = setTimeout(() => provider.refresh(), Math.max(0, delay));
  };

  context.subscriptions.push(
    vscode.window.registerTreeDataProvider("tclFunctionNavigator", provider),
    vscode.commands.registerCommand(
      "tclFunctionNavigator.refresh",
      () => provider.refresh()
    ),
    vscode.commands.registerCommand(
      "tclFunctionNavigator.revealSymbol",
      async (
        uri: vscode.Uri,
        range: vscode.Range,
        selectionRange: vscode.Range
      ) => {
        const document = await vscode.workspace.openTextDocument(uri);
        const editor = await vscode.window.showTextDocument(document);
        editor.selection = new vscode.Selection(
          selectionRange.start,
          selectionRange.end
        );
        editor.revealRange(range, vscode.TextEditorRevealType.InCenter);
      }
    ),
    vscode.window.onDidChangeActiveTextEditor(() => provider.refresh()),
    vscode.workspace.onDidSaveTextDocument((document) => {
      if (isTclDocument(document)) {
        provider.refresh();
      }
    }),
    vscode.workspace.onDidChangeTextDocument((event) => {
      if (
        event.document === vscode.window.activeTextEditor?.document &&
        isTclDocument(event.document)
      ) {
        scheduleRefresh();
      }
    }),
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (event.affectsConfiguration("tclFunctionNavigator")) {
        provider.refresh();
      }
    }),
    {
      dispose: () => {
        if (refreshTimer) {
          clearTimeout(refreshTimer);
        }
      }
    }
  );

  provider.refresh();
}

export function deactivate(): void {
  // 登録したリソースはExtensionContextによって破棄されます。
}
