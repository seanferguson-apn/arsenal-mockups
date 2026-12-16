import { useEffect, useState } from "react";
import { PREVIEW_PARAMS, subscribe, type ArsenalParams } from "../bridge/appian";

/** The SAIL parameters, and whether they came from Appian (live) or the local preview. */
export function useArsenalParams(): { params: ArsenalParams; live: boolean } {
  const [state, setState] = useState<{ params: ArsenalParams; live: boolean }>({ params: PREVIEW_PARAMS, live: false });
  useEffect(() => {
    subscribe((params, live) => setState({ params, live }));
  }, []);
  return state;
}
