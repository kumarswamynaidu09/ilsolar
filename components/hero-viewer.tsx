"use client";

import dynamic from "next/dynamic";
import * as Dialog from "@radix-ui/react-dialog";
import { Box, X } from "lucide-react";
import { useState } from "react";
import { buttonVariants } from "@/components/ui/button";

const Scene = dynamic(() => import("./solar-scene"), {
  ssr: false,
  loading: () => <div className="page-skeleton model-loading" role="status">Loading the solar panel model…</div>,
});
export function HeroViewer() {
  const [open, setOpen] = useState(false);
  const [supported, setSupported] = useState(false);
  return <Dialog.Root open={open} onOpenChange={value => {
    if (value) {
      try {
        const context = document.createElement("canvas").getContext("webgl2");
        setSupported(!!context);
        context?.getExtension("WEBGL_lose_context")?.loseContext();
      } catch {setSupported(false);}
    }
    setOpen(value);
  }}>
    <Dialog.Trigger className={buttonVariants({variant:"outline", className:"viewer-button"})}><Box size={19}/> Explore in 3D</Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="overlay"/><Dialog.Content className="dialog model-dialog">
      <Dialog.Close className="dialog-close" aria-label="Close 3D viewer"><X/></Dialog.Close>
      <Dialog.Title>Explore a solar module</Dialog.Title>
      <Dialog.Description>Drag or use the rotation controls to inspect the module. The energy flow control illustrates how it carries current.</Dialog.Description>
      {open && (supported ? <Scene/> : <div className="static-panel" role="img" aria-label="Static diagram of a solar panel with a grid of photovoltaic cells"/>)}
    </Dialog.Content></Dialog.Portal>
  </Dialog.Root>;
}
