"use client";

import { QRCodeSVG } from "qrcode.react";

export function TicketQrCode({ value }: { value: string }) {
  return (
    <div className="rounded-lg bg-white p-3">
      <QRCodeSVG
        value={value}
        size={180}
        level="M"
        marginSize={1}
      />
    </div>
  );
}
