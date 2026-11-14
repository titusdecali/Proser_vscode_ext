/** File-name ordering that matches the VS Code Explorer's default sort
 *  (`explorer.sortOrder: "default"`), so the Chapters list, compile order, and
 *  Story Memory order all match what the author sees in the Explorer.
 *
 *  VS Code (src/vs/base/common/comparers.ts, `compareFileNamesDefault`) uses an
 *  `Intl.Collator` with `numeric: true` and `sensitivity: 'base'`: digit runs
 *  compare as numbers ("Chapter 2" < "Chapter 10") and case is ignored. Names
 *  the collator calls equal are ordered shorter first. */

const collator = new Intl.Collator(undefined, { numeric: true, sensitivity: 'base' });

/** Compares two file names (no path) the way the VS Code Explorer does. */
export function compareFileNames(a: string, b: string): number {
  const result = collator.compare(a, b);
  if (result !== 0) {
    return result;
  }
  if (a.length !== b.length) {
    return a.length < b.length ? -1 : 1;
  }
  // Same length and collator-equal (e.g. case-only twins): fall back to code
  // points so the order is the same on every run.
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Compares two `/`-separated relative paths the way the Explorer shows a
 *  folder tree: segment by segment, folders before files at the same level. */
export function compareRelPaths(a: string, b: string): number {
  const pa = a.split('/');
  const pb = b.split('/');
  const n = Math.min(pa.length, pb.length);
  for (let i = 0; i < n; i++) {
    const aIsDir = i < pa.length - 1;
    const bIsDir = i < pb.length - 1;
    if (aIsDir !== bIsDir) {
      return aIsDir ? -1 : 1;
    }
    const c = compareFileNames(pa[i], pb[i]);
    if (c !== 0) {
      return c;
    }
  }
  return pa.length - pb.length;
}
