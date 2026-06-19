export interface ParsedTclSymbol {
  name: string;
  kind: "proc";
  line: number;
  character: number;
  signature?: string;
  namespace?: string;
  children: ParsedTclSymbol[];
}

interface LogicalLine {
  text: string;
  startLine: number;
  sourceLine: string;
}

const procPattern = /^\s*proc\s+([^\s{]+)(?:\s+(.*))?$/s;

export function parseTclSymbols(text: string): ParsedTclSymbol[] {
  const logicalLines = buildLogicalLines(text.split(/\r?\n/));
  const symbols: ParsedTclSymbol[] = [];

  for (const logicalLine of logicalLines) {
    const trimmed = logicalLine.text.trimStart();
    if (trimmed.length === 0 || trimmed.startsWith("#")) {
      continue;
    }

    const match = procPattern.exec(logicalLine.text);
    if (!match) {
      continue;
    }

    const name = match[1];
    const character = logicalLine.sourceLine.indexOf(name);
    if (character < 0) {
      continue;
    }

    symbols.push({
      name,
      kind: "proc",
      line: logicalLine.startLine,
      character,
      signature: extractArgumentList(match[2]),
      namespace: extractNamespace(name),
      children: []
    });
  }

  return symbols;
}

function buildLogicalLines(lines: string[]): LogicalLine[] {
  const logicalLines: LogicalLine[] = [];
  let buffer = "";
  let startLine = 0;
  let sourceLine = "";

  lines.forEach((line, lineNumber) => {
    if (buffer.length === 0) {
      startLine = lineNumber;
      sourceLine = line;
    }

    const continued = /\\\s*$/.test(line);
    const fragment = continued ? line.replace(/\\\s*$/, "") : line;
    buffer += (buffer.length > 0 ? " " : "") + fragment.trimEnd();

    if (!continued) {
      logicalLines.push({ text: buffer, startLine, sourceLine });
      buffer = "";
      sourceLine = "";
    }
  });

  if (buffer.length > 0) {
    logicalLines.push({ text: buffer, startLine, sourceLine });
  }

  return logicalLines;
}

function extractArgumentList(remainder: string | undefined): string | undefined {
  if (!remainder) {
    return undefined;
  }

  const trimmed = remainder.trimStart();
  if (!trimmed.startsWith("{")) {
    return undefined;
  }

  let depth = 0;
  for (let index = 0; index < trimmed.length; index += 1) {
    const character = trimmed[index];
    if (character === "{") {
      depth += 1;
    } else if (character === "}") {
      depth -= 1;
      if (depth === 0) {
        return trimmed.slice(0, index + 1);
      }
    }
  }

  return undefined;
}

function extractNamespace(name: string): string | undefined {
  const separator = name.lastIndexOf("::");
  if (separator <= 0) {
    return undefined;
  }

  return name.slice(0, separator) || "::";
}
