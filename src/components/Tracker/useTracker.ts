import { useContext } from "react";
import { trackerContext } from "./TrackerContext";

export const useTracker = () => {
  const context = useContext(trackerContext);
  if (!context) throw new Error("useTracker must be used inside TrackerProvider");
  return context;
};

