// Immutable deep get/set for dotted paths like "hero.buttons.0.label".
// Numeric path segments address array indices. Used by the inline editor so a
// single helper can update any field anywhere in the portfolio tree.

export function deepGet(obj, path) {
  return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), obj);
}

export function deepSet(obj, path, value) {
  const keys = path.split('.');
  const clone = Array.isArray(obj) ? [...obj] : { ...obj };
  let cursor = clone;

  for (let i = 0; i < keys.length - 1; i += 1) {
    const key = keys[i];
    const child = cursor[key];
    // Clone the next level so we never mutate the original tree.
    const copy = Array.isArray(child) ? [...child] : { ...(child ?? {}) };
    cursor[key] = copy;
    cursor = copy;
  }

  cursor[keys[keys.length - 1]] = value;
  return clone;
}
