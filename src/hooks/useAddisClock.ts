import { useEffect, useMemo, useState } from "react";

export function useAddisClock() {
  const fmt = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "Africa/Addis_Ababa",
      }),
    [],
  );

  const [now, setNow] = useState(() => fmt.format(new Date()));

  useEffect(() => {
    const id = window.setInterval(() => setNow(fmt.format(new Date())), 15000);
    return () => window.clearInterval(id);
  }, [fmt]);

  return now;
}

