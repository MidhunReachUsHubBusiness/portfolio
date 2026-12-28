"use client";

import React from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";

function SortableRow({
  id,
  index,
  total,
  onMove,
  children,
}: {
  id: string;
  index: number;
  total: number;
  onMove: (from: number, to: number) => void;
  children: React.ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.65 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="flex items-stretch gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)]/70 p-3"
    >
      <div className="flex flex-col items-center justify-center gap-1 border-r border-[var(--border)] pr-2">
        <button
          type="button"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
          className="cursor-grab rounded p-1 text-[var(--text-quiet)] hover:bg-[var(--surface-subtle)] hover:text-[var(--text)] active:cursor-grabbing"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex gap-0.5">
          <button
            type="button"
            disabled={index === 0}
            aria-label="Move up"
            onClick={() => onMove(index, index - 1)}
            className="rounded p-0.5 text-[var(--text-quiet)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
          >
            <ArrowUp className="h-3 w-3" />
          </button>
          <button
            type="button"
            disabled={index === total - 1}
            aria-label="Move down"
            onClick={() => onMove(index, index + 1)}
            className="rounded p-0.5 text-[var(--text-quiet)] hover:bg-[var(--surface-subtle)] disabled:opacity-30"
          >
            <ArrowDown className="h-3 w-3" />
          </button>
        </div>
      </div>
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

export function SortableList<T>({
  items,
  getId,
  onReorder,
  renderItem,
}: {
  items: T[];
  getId: (item: T) => string;
  onReorder: (nextItems: T[]) => void;
  renderItem: (item: T, index: number) => React.ReactNode;
}) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIdx = items.findIndex((x) => getId(x) === active.id);
    const newIdx = items.findIndex((x) => getId(x) === over.id);
    if (oldIdx < 0 || newIdx < 0) return;
    onReorder(arrayMove(items, oldIdx, newIdx));
  }

  function handleStepMove(from: number, to: number) {
    if (to < 0 || to >= items.length) return;
    onReorder(arrayMove(items, from, to));
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={items.map(getId)}
        strategy={verticalListSortingStrategy}
      >
        <div className="space-y-2.5">
          {items.map((item, idx) => (
            <SortableRow
              key={getId(item)}
              id={getId(item)}
              index={idx}
              total={items.length}
              onMove={handleStepMove}
            >
              {renderItem(item, idx)}
            </SortableRow>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}
