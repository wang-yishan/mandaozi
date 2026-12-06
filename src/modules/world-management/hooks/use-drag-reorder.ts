import { useRef, useState, type DragEvent } from "react";

export function useDragReorder<T>(items: T[], setItems: (next: T[]) => void) {
  const dragIndex = useRef<number | null>(null);
  const [dragOver, setDragOver] = useState<number | null>(null);
  return {
    dragOverIndex: dragOver,
    getDragProps: (index: number) => ({
      draggable: true,
      style: { cursor: "grab" } as const,
      onDragStart: (e: DragEvent) => {
        dragIndex.current = index;
        e.dataTransfer.effectAllowed = "move";
      },
      onDragOver: (e: DragEvent) => {
        e.preventDefault();
        setDragOver(index);
      },
      onDragLeave: () => setDragOver((cur) => (cur === index ? null : cur)),
      onDragEnd: () => { dragIndex.current = null; setDragOver(null); },
      onDrop: () => {
        const from = dragIndex.current;
        dragIndex.current = null;
        setDragOver(null);
        if (from == null || from === index) return;
        const next = [...items];
        const [moved] = next.splice(from, 1);
        next.splice(index, 0, moved);
        setItems(next);
      },
    }),
  };
}
