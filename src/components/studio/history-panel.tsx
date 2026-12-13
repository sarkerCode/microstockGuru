"use client";

import { Redo2, Undo2 } from "lucide-react";
import { useStore } from "zustand";

import { Button } from "@/components/ui/button";
import { useStudio } from "@/store/studio";

export function HistoryPanel() {
  const pastStates = useStore(useStudio.temporal, (state) => state.pastStates);
  const futureStates = useStore(
    useStudio.temporal,
    (state) => state.futureStates,
  );

  const recent = pastStates.slice(-20);
  const start = pastStates.length - recent.length;

  return (
    <section className="space-y-2 rounded-xl border bg-card p-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold">History</h2>
        <div className="flex gap-1">
          <Button
            size="icon-xs"
            variant="outline"
            aria-label="Undo"
            disabled={pastStates.length === 0}
            onClick={() => useStudio.temporal.getState().undo()}
          >
            <Undo2 />
          </Button>
          <Button
            size="icon-xs"
            variant="outline"
            aria-label="Redo"
            disabled={futureStates.length === 0}
            onClick={() => useStudio.temporal.getState().redo()}
          >
            <Redo2 />
          </Button>
        </div>
      </div>

      <ol className="max-h-36 space-y-1 overflow-y-auto">
        {recent.length === 0 ? (
          <li className="text-xs text-muted-foreground">No history yet.</li>
        ) : (
          recent.map((state, index) => (
            <li key={`${start + index}-${state.recipe?.seed ?? "state"}`}>
              <button
                type="button"
                className="w-full truncate rounded-md px-2 py-1 text-left font-mono text-[11px] text-muted-foreground hover:bg-accent"
                onClick={() => {
                  const steps = pastStates.length - (start + index);
                  for (let i = 0; i < steps; i++) {
                    useStudio.temporal.getState().undo();
                  }
                }}
              >
                {start + index + 1}. {state.recipe?.seed ?? "state"}
              </button>
            </li>
          ))
        )}
      </ol>
    </section>
  );
}
