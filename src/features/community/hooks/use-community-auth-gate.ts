"use client";

import { useState } from "react";
import { useAppSession } from "@/features/auth/client/session-query";

export function useCommunityAuthGate() {
  const { data: session, isPending } = useAppSession();
  const [modalOpen, setModalOpen] = useState(false);

  const requireAuth = (action: () => void) => {
    if (isPending) return;
    if (!session?.user) {
      setModalOpen(true);
      return;
    }
    action();
  };

  return {
    isAuthed: Boolean(session?.user),
    isPending,
    modalOpen,
    closeModal: () => setModalOpen(false),
    requireAuth,
  };
}
