import { useEffect, useState } from 'react';

/**
 * Subscribe to a media query.
 *
 * Used where a layout change is structural rather than cosmetic — CSS can move
 * a box, but it cannot turn a plain list into a collapsible one, because
 * `<details>` visibility is controlled by the `open` attribute and not by any
 * property a stylesheet can set.
 *
 * Starts `false` so the first paint matches the desktop markup, then corrects
 * on mount. That way a narrow viewport never renders eight expanded groups
 * before collapsing them, which would show as a visible jump.
 */
export default function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia(query).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const list = window.matchMedia(query);
    const onChange = (e) => setMatches(e.matches);

    setMatches(list.matches);
    // Safari below 14 only has the deprecated addListener.
    if (list.addEventListener) list.addEventListener('change', onChange);
    else list.addListener(onChange);

    return () => {
      if (list.removeEventListener) list.removeEventListener('change', onChange);
      else list.removeListener(onChange);
    };
  }, [query]);

  return matches;
}
