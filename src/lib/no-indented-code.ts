type Data = { micromarkExtensions?: unknown[] };

/**
 * Remark plugin: turns off "4-space indent = code block". Pasted text often starts lines with
 * spaces, and learners would see a monospace box instead of a paragraph. Fenced ``` code still works.
 */
export function remarkNoIndentedCode(this: { data: () => object }): void {
  ((this.data() as Data).micromarkExtensions ??= []).push({ disable: { null: ["codeIndented"] } });
}
