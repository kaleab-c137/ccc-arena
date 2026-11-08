import { useState, useCallback } from "react";
import type { Page } from "../types";

export function useNavigation(initialPage: Page = "Home") {
  const [page, setPage] = useState<Page>(initialPage);

  const navigateTo = useCallback((p: Page) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  return { page, setPage, navigateTo };
}
