import React, { useCallback, useEffect, useState } from "react";
import Tour from "../components/shared/Tour/Tour";
import { getTour } from "../tours";
import { isTourSeen, markTourSeen } from "../tours/tourStorage";
import { useAppContext } from "../context/context";

const DONE_EVENT = "tour:done";

let activeTourId = null;

const sidebarVisible = () => {
  const el = document.querySelector('[data-tour^="nav:"]');
  if (!el) return false;
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.height > 0;
};

export const useTour = (role, page, ready = true) => {
  const { user } = useAppContext();
  const userId = user?.id ?? user?.doctor?.id ?? user?.username ?? null;

  const [open, setOpen] = useState(false);
  const [tick, setTick] = useState(0);
  const steps = getTour(role, page);
  const tourId = `${role}:${page}`;

  useEffect(() => {
    const onDone = () => setTick((t) => t + 1);
    window.addEventListener(DONE_EVENT, onDone);
    return () => window.removeEventListener(DONE_EVENT, onDone);
  }, []);

  useEffect(() => {
    if (!ready || !user || steps.length === 0) return;
    if (isTourSeen(userId, role, page)) return;

    const t = setTimeout(() => {
      if (activeTourId && activeTourId !== tourId) return;
      if (
        page !== "sidebar" &&
        !isTourSeen(userId, role, "sidebar") &&
        sidebarVisible()
      )
        return;
      activeTourId = tourId;
      setOpen(true);
    }, 500);
    return () => clearTimeout(t);
  }, [ready, user, userId, role, page, tick, tourId]);

  const handleClose = useCallback(
    (reason) => {
      if (reason !== "empty") markTourSeen(userId, role, page);
      setOpen(false);
      if (activeTourId === tourId) activeTourId = null;
      window.dispatchEvent(new Event("tour:done"));
    },
    [userId, role, page, tourId],
  );

  const startTour = useCallback(() => setOpen(true), []);

  const tourElement = <Tour steps={steps} open={open} onClose={handleClose} />;

  return { tourElement, startTour };
};
