import assert from "node:assert/strict";
import test from "node:test";
import { parseTclSymbols } from "../src/tclParser";

test("基本procと引数を解析する", () => {
  const symbols = parseTclSymbols(`proc main {} {
    puts "hello"
}

proc read_report {file_name threshold} {
    puts $file_name
}`);

  assert.deepEqual(
    symbols.map(({ name, kind, line, signature }) => ({
      name,
      kind,
      line,
      signature
    })),
    [
      { name: "main", kind: "proc", line: 0, signature: "{}" },
      {
        name: "read_report",
        kind: "proc",
        line: 4,
        signature: "{file_name threshold}"
      }
    ]
  );
});

test("名前空間付きprocを解析する", () => {
  const [symbol] = parseTclSymbols(`proc ::pkg::run {args} {
    puts $args
}`);

  assert.equal(symbol.name, "::pkg::run");
  assert.equal(symbol.namespace, "::pkg");
});

test("コメント行を除外する", () => {
  const symbols = parseTclSymbols(`# proc commented_out {} {}
    # proc also_commented_out {} {}`);

  assert.deepEqual(symbols, []);
});

test("namespace eval内のprocを検出する", () => {
  const symbols = parseTclSymbols(`namespace eval ::my_pkg {
    proc run {} {
        puts "run"
    }
}`);

  assert.deepEqual(symbols.map(({ name, line }) => ({ name, line })), [
    { name: "run", line: 1 }
  ]);
});

test("バックスラッシュ継続のproc宣言を検出する", () => {
  const symbols = parseTclSymbols(`proc long_proc \\
    {a b c} \\
    {
        puts $a
    }`);

  assert.equal(symbols.length, 1);
  assert.equal(symbols[0].name, "long_proc");
  assert.equal(symbols[0].line, 0);
  assert.equal(symbols[0].signature, "{a b c}");
});

test("文字列内のproc風テキストを除外する", () => {
  const symbols = parseTclSymbols(`puts "proc fake {} {}"
set text {proc also_fake {} {}}`);

  assert.deepEqual(symbols, []);
});

test("ファイル出現順を維持する", () => {
  const symbols = parseTclSymbols(`proc z_last {} {}
proc a_first {} {}`);

  assert.deepEqual(symbols.map(({ name }) => name), ["z_last", "a_first"]);
});
