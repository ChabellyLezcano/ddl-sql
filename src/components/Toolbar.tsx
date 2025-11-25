"use client";

import { toPng, toSvg } from "html-to-image";
import { useErdStore } from "@/store/erdStore";
import { Button } from "@/components/ui/Button";

function download(dataUrl: string, filename: string) {
  const a = document.createElement("a");
  a.href = dataUrl;
  a.download = filename;
  a.click();
}

export default function Toolbar() {
  const rfInstance = useErdStore((s) => s.rfInstance);
  const canvasEl = useErdStore((s) => s.canvasEl);

  async function exportPNG() {
    if (!canvasEl) return;

    const dataUrl = await toPng(canvasEl, {
      pixelRatio: 2,
      backgroundColor: "#151B38",
      filter: (node) => {
        // Exclude overlays from export
        const el = node as HTMLElement;
        if (!el.classList) return true;

        return !(
          el.classList.contains("react-flow__minimap") ||
          el.classList.contains("react-flow__controls") ||
          el.classList.contains("react-flow__panel") ||
          el.classList.contains("react-flow__attribution")
        );
      },
    });

    download(dataUrl, "erd-diagram.png");
  }

  async function exportSVG() {
    if (!canvasEl) return;

    const dataUrl = await toSvg(canvasEl, {
      backgroundColor: "#151B38",
      filter: (node) => {
        // Exclude overlays from export
        const el = node as HTMLElement;
        if (!el.classList) return true;

        return !(
          el.classList.contains("react-flow__minimap") ||
          el.classList.contains("react-flow__controls") ||
          el.classList.contains("react-flow__panel") ||
          el.classList.contains("react-flow__attribution")
        );
      },
    });

    download(dataUrl, "erd-diagram.svg");
  }

  function fitView() {
    rfInstance?.fitView({ padding: 0.2 });
  }

  return (
    <div className="flex items-center gap-2">
      <Button onClick={fitView} variant="secondary" title="Fit to view">
        Fit
      </Button>

      <div className="h-6 w-px bg-border mx-1" />

      <Button onClick={exportPNG} disabled={!canvasEl} variant="secondary">
        PNG
      </Button>
      <Button onClick={exportSVG} disabled={!canvasEl} variant="secondary">
        SVG
      </Button>
    </div>
  );
}
