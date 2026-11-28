import { useCallback, useEffect, useRef, useState } from "react";

// Observe landing-page sections without ever initiating a scroll. Anchor links
// retain native history, deep links, and modified-click behavior.
export function useScrollSpy(sectionIds: string[]) {
  const key = sectionIds.join("|");
  const [activeId, setActiveId] = useState(sectionIds[0] ?? "top");
  const selectRef = useRef<(id: string) => void>(() => {});

  useEffect(() => {
    const sections = key.split("|").flatMap((id) => {
      const element = document.getElementById(id);
      return element ? [{ id, element }] : [];
    });
    if (!sections.length) return;
    let frame = 0;
    let pending: string | null = null;
    let pendingOriginY = 0;
    let pendingHasMoved = false;
    let settleTimer = 0;
    let guardTimer = 0;

    const update = () => {
      frame = 0;
      // The document boundary is authoritative even when an anchor transition
      // was interrupted without wheel/keydown (e.g. dragging the scrollbar).
      // Do not undo a newly selected outbound link before it starts moving.
      if (scrollY <= 2 && (!pending || pending === sections[0].id || pendingOriginY > 2 || pendingHasMoved)) {
        clearTimeout(settleTimer);
        clearTimeout(guardTimer);
        pending = null;
        setActiveId(sections[0].id);
        return;
      }
      if (pending) return;
      const page = document.documentElement;
      const headerHeight = document.querySelector(".header")?.getBoundingClientRect().height ?? 0;
      const readingLine = Math.min(innerHeight * 0.4, headerHeight + innerHeight * 0.2);
      // The last section may be too short to reach the reading line.
      if (scrollY > 0 && Math.ceil(scrollY + page.clientHeight) >= page.scrollHeight - 3) {
        setActiveId(sections[sections.length - 1].id);
        return;
      }
      let current = sections[0].id;
      for (const section of sections) {
        if (section.element.getBoundingClientRect().top <= readingLine) current = section.id;
        else break;
      }
      setActiveId(current);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const finish = () => {
      clearTimeout(settleTimer);
      clearTimeout(guardTimer);
      pending = null;
      schedule();
    };
    const finishIfArrived = () => {
      if (pending) {
        const target = sections.find((section) => section.id === pending)!;
        const page = document.documentElement;
        const padding = parseFloat(getComputedStyle(page).scrollPaddingTop) || 0;
        const destination = Math.max(0, Math.min(
          page.scrollHeight - page.clientHeight,
          scrollY + target.element.getBoundingClientRect().top - padding,
        ));
        if (Math.abs(scrollY - destination) > 3) return;
      }
      finish();
    };
    const select = (id: string) => {
      if (!sections.some((section) => section.id === id)) return;
      pending = id;
      pendingOriginY = scrollY;
      pendingHasMoved = false;
      setActiveId(id);
      clearTimeout(settleTimer);
      clearTimeout(guardTimer);
      // Also releases a click on an already aligned section with no scroll event.
      settleTimer = window.setTimeout(finishIfArrived, 160);
      // Escape hatch for a browser-cancelled transition. Actual manual input
      // releases immediately; slow/throttled scroll frames do not look like it.
      guardTimer = window.setTimeout(finish, 8000);
    };
    selectRef.current = select;
    const onScroll = () => {
      if (pending && Math.abs(scrollY - pendingOriginY) > 2) pendingHasMoved = true;
      schedule();
      if (pending) {
        clearTimeout(settleTimer);
        settleTimer = window.setTimeout(finishIfArrived, 160);
      }
    };
    const onScrollEnd = (event: Event) => {
      // Element scrollend events bubble too. Scrolling the compact panel or a
      // textarea must not finish the document's native anchor transition.
      if (event.target === document || event.target === window) finishIfArrived();
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      if ((event.target as HTMLElement)?.closest("input, textarea, select, dialog")) return;
      if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].includes(event.key)) finish();
    };
    const manualInput = (event: Event) => {
      if (event.type === "wheel") {
        const panel = (event.target as HTMLElement)?.closest?.(".rubber-dock") as HTMLElement | null | undefined;
        // The desktop dock passes wheel input through to the page. Only a
        // genuinely scrollable compact panel consumes the wheel itself.
        if (panel && panel.scrollHeight > panel.clientHeight) return;
        finish();
        return;
      }
      // Reopening the panel during an anchor transition is not a manual scroll.
      if ((event.target as HTMLElement)?.closest?.(".rubber-dock-shell")) return;
      finish();
    };
    const onHash = () => {
      // A URL restored by Back/Forward may retain #equipment while the browser
      // restores scrollY=0. Only an explicit dock click owns an anchor guard;
      // the fragment alone is not evidence of the currently visible section.
      if (pending && pending === location.hash.slice(1)) return;
      finish();
    };
    const observer = new IntersectionObserver(schedule, {
      rootMargin: "-15% 0px -55% 0px",
      threshold: [0, 1],
    });
    sections.forEach(({ element }) => observer.observe(element));
    const resizeObserver = new ResizeObserver(schedule);
    sections.forEach(({ element }) => resizeObserver.observe(element));
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scrollend", onScrollEnd);
    window.addEventListener("resize", finish);
    window.addEventListener("wheel", manualInput, { passive: true });
    window.addEventListener("touchstart", manualInput, { passive: true });
    window.addEventListener("pointerdown", manualInput, { passive: true });
    window.addEventListener("keydown", onKey);
    window.addEventListener("hashchange", onHash);
    schedule();
    return () => {
      selectRef.current = () => {};
      cancelAnimationFrame(frame);
      clearTimeout(settleTimer);
      clearTimeout(guardTimer);
      observer.disconnect();
      resizeObserver.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("scrollend", onScrollEnd);
      window.removeEventListener("resize", finish);
      window.removeEventListener("wheel", manualInput);
      window.removeEventListener("touchstart", manualInput);
      window.removeEventListener("pointerdown", manualInput);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("hashchange", onHash);
    };
  }, [key]);

  const select = useCallback((id: string) => selectRef.current(id), []);
  return { activeId, select };
}
