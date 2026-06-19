# Tcl Function Navigator

Tclファイル内の`proc`定義へ素早く移動するための、軽量なVS Code拡張機能です。

Innovus、PrimeTime、Calibre、RedHawk-SCなどで使用する大きなEDA Tclスクリプトを想定しています。解析は拡張機能内で完結するため、VSIXをインストールした実行環境にはNode.js、npm、インターネット接続は不要です。

## 主な機能

- `.tcl`ファイル内の`proc`をファイル出現順に一覧表示
- `proc ::pkg::run`のような名前空間付き定義に対応
- `\`で継続された複数行の`proc`宣言に対応
- 一覧の項目をクリックすると、定義行へ移動して`proc`名を選択
- エディター切り替え、保存、編集停止後に自動更新
- `.sdc`、`.xdc`、`.do`、`.cmd`も設定により解析可能
- VSIXによるオフライン配布に対応

## 表示例

`test/sample.tcl`を開くと、Explorerに次のような一覧が表示されます。

```text
Tcl Proc 一覧
|-- proc main
|-- proc read_report
|-- proc parse_timing_path
|-- proc write_summary
|-- proc ::eda::run_flow
`-- proc long_proc
```

## 動作要件

- VS Code 1.85.0以降
- Windows、Linux、WSL上のVS Code

Tcl Language Serverは不要です。

## オフライン環境へのインストール

GitHub Releasesから`tcl-function-navigator-0.0.1.vsix`をダウンロードし、オフライン環境へファイルとしてコピーしてください。

VS Codeのコマンドパレットから**Extensions: Install from VSIX...**を実行するか、次のコマンドでインストールします。

```sh
code --install-extension tcl-function-navigator-0.0.1.vsix
```

### 共有VS Code環境へインストールする場合

ユーザーデータと拡張機能の保存先を明示します。

```sh
code \
  --user-data-dir "$HOME/.vscode-userdata" \
  --extensions-dir "$HOME/.vscode-extensions" \
  --install-extension ./tcl-function-navigator-0.0.1.vsix
```

起動時にも、インストール時と同じ保存先を指定してください。

```sh
code \
  --user-data-dir "$HOME/.vscode-userdata" \
  --extensions-dir "$HOME/.vscode-extensions"
```

## 使い方

1. Tclファイルを開きます。
2. Explorerサイドバーを開きます。
3. **Tcl Proc 一覧**ビューを探します。
4. 移動したい`proc`名をクリックします。
5. エディターが定義行へ移動し、`proc`名を選択します。

一覧を手動更新する場合は、ビュー右上の更新アイコンをクリックするか、コマンドパレットから**Tcl Function Navigator: 一覧を更新**を実行してください。

### Tclとして認識されない場合

VS Codeの`settings.json`へ次の関連付けを追加してください。

```json
{
  "files.associations": {
    "*.tcl": "tcl",
    "*.sdc": "tcl",
    "*.xdc": "tcl",
    "*.do": "tcl",
    "*.cmd": "tcl"
  }
}
```

`.tcl`は拡張子だけでも解析できます。追加拡張子は設定`tclFunctionNavigator.extraFileExtensions`で変更できます。

## 開発方法

ビルド環境にのみNode.js 20以降とnpmが必要です。

```sh
npm install
npm run compile
npm test
```

VS Codeで`F5`を押すと、`test/sample.tcl`を開いたExtension Development Hostが起動します。

## VSIXの作成

インターネットへ接続できるビルド環境で実行します。

```sh
npm install
npm run compile
npm test
npm run package
```

成果物として`tcl-function-navigator-0.0.1.vsix`が生成されます。このファイルだけをオフライン環境へ持ち込めます。

## 検証

`npm test`では次のケースを検証します。

- 基本的な`proc`
- 引数付き`proc`
- 名前空間付き`proc`
- コメント行の除外
- `namespace eval`内の`proc`
- バックスラッシュ継続宣言
- 文字列内の`proc`風テキストの除外
- ファイル出現順の維持

画面操作は`test/sample.tcl`を開き、一覧表示、クリック移動、保存後の更新、編集停止後の更新を確認してください。

## 制限事項

- Tclの完全な構文解析は行いません。
- 複雑な文字列やbrace内に記述された`proc`風テキストを完全に除外する保証はありません。
- `namespace eval`は階層表示せず、内部の`proc`をフラットに表示します。
- 複数ファイル横断検索には対応しません。
- procedure呼び出し関係、`source`依存関係、call graphは解析しません。
- EDAツール固有コマンドは解析しません。

将来はnamespace階層表示、`source`依存関係ツリー、call graph、EDAフロー見出し、Markdown一覧出力への拡張を想定しています。

## トラブルシューティング

### Tcl Proc 一覧が表示されない

- Explorer見出し右側の`...`を開き、**Tcl Proc 一覧**にチェックが付いているか確認してください。
- ファイル拡張子が`.tcl`、または追加対象拡張子であることを確認してください。
- **Tcl Function Navigator: 一覧を更新**を実行してください。
- Tclとして認識されない場合は、前述の`files.associations`を設定してください。

### VSIXをインストールできない

VSIXがZIPファイルとして正常か確認します。

```sh
file tcl-function-navigator-0.0.1.vsix
unzip -t tcl-function-navigator-0.0.1.vsix
sha256sum tcl-function-navigator-0.0.1.vsix
```

`multi-disk zip files are not supported`と表示される場合は、VSIXが破損している可能性が高いです。フォルダーとしてではなくファイルとして再コピーしてください。

転送経路でバイナリファイルが壊れる場合は、送信側でbase64化し、受信側で復元したあとSHA-256が一致することを確認してください。

```sh
base64 tcl-function-navigator-0.0.1.vsix > tcl-function-navigator-0.0.1.vsix.b64
base64 -d tcl-function-navigator-0.0.1.vsix.b64 > tcl-function-navigator-0.0.1.vsix
sha256sum tcl-function-navigator-0.0.1.vsix
```

## ライセンス

MIT License
