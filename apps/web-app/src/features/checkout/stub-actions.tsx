"use client";

import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

type StubActionsProps = { orderId: string; receipt: string };

/* Download saves the receipt as a text file made in the browser; Print prints the page, where print
   styles hide the header and the buttons. No libraries (R-DEP). */
export function StubActions({ orderId, receipt }: StubActionsProps) {
  const download = () => {
    const url = URL.createObjectURL(new Blob([receipt], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `tixora-${orderId}.txt`;
    link.click();
    /* After the click has started the download. */
    setTimeout(() => {
      URL.revokeObjectURL(url);
    }, 0);
  };

  return (
    <div className="flex gap-3 print:hidden">
      <Button
        size="icon"
        title="Download receipt"
        aria-label="Download receipt"
        onClick={download}
        className="size-11 rounded-control"
      >
        <Download className="size-5" aria-hidden="true" />
      </Button>
      <Button
        size="icon"
        title="Print order"
        aria-label="Print order"
        onClick={() => {
          window.print();
        }}
        className="size-11 rounded-control bg-primary text-white hover:bg-primary/85"
      >
        <Printer className="size-5" aria-hidden="true" />
      </Button>
    </div>
  );
}
