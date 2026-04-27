import { useState } from "react";
import { createPortal } from "react-dom";
import { Download, X } from "lucide-react";
import { Button } from "#/components/ui/button";

interface Props {
  downloadUrl: string;
  pricingCents: number;
  paymentInfo: { legalName: string; iban: string } | null;
  projectTitle: string;
}

export default function TosDownloadDialog({
  downloadUrl,
  pricingCents,
  paymentInfo,
  projectTitle,
}: Props) {
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);

  const hasPrice = pricingCents > 0;
  const priceLabel = `€${(pricingCents / 100).toFixed(2)}`;

  return (
    <>
      <Button
        onClick={() => setOpen(true)}
        className="flex w-full items-center justify-center gap-2"
      >
        <Download className="h-4 w-4" />
        Download ZIP
      </Button>

      {open && createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4"
          onClick={() => setOpen(false)}
        >
          <div
            className="island-shell relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={() => setOpen(false)}
              className="absolute right-4 top-4 rounded-full p-1.5 text-[var(--sea-ink-soft)] transition hover:text-[var(--sea-ink)]"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>

            <h2 className="mb-1 text-lg font-bold text-[var(--sea-ink)]">
              Download Terms
            </h2>
            <p className="mb-4 text-sm text-[var(--sea-ink-soft)]">
              {projectTitle}
            </p>

            <div className="space-y-3 text-sm text-[var(--sea-ink-soft)]">
              <p>
                This project is provided as free, open-source software. You may
                use, modify, and distribute it under the terms of its license.
              </p>

              {hasPrice && (
                <div className="rounded-xl border border-[var(--line)] bg-[var(--sand)] px-4 py-3">
                  <p className="font-semibold text-[var(--sea-ink)]">
                    Recommended contribution: {priceLabel} / month
                  </p>
                  <p className="mt-1">
                    If you use this project in daily production, we kindly ask
                    you to support the developer by paying the suggested amount
                    via invoice. This is voluntary — we do not enforce it —
                    but it helps fund more open-source ABAP tooling.
                  </p>

                  {paymentInfo && (
                    <div className="mt-3 space-y-1 rounded-lg bg-[var(--sand)] p-3 font-mono text-xs">
                      <div>
                        <span className="font-semibold not-italic">
                          Recipient:{" "}
                        </span>
                        {paymentInfo.legalName}
                      </div>
                      <div>
                        <span className="font-semibold not-italic">IBAN: </span>
                        {paymentInfo.iban}
                      </div>
                      <p className="mt-2 font-sans text-[var(--sea-ink-soft)] not-italic">
                        Reference: bplean — {projectTitle}
                      </p>
                    </div>
                  )}
                </div>
              )}

              <p>
                By downloading you confirm you have read the project's license
                and understand the voluntary contribution model above.
              </p>
            </div>

            <label className="mt-5 flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--lagoon-deep)]"
              />
              <span className="text-sm text-[var(--sea-ink)]">
                I have read and understood the terms above.
              </span>
            </label>

            <div className="mt-5 flex gap-3">
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setOpen(false)}
              >
                Cancel
              </Button>
              <Button
                disabled={!agreed}
                className="flex-1 gap-2"
                onClick={() => {
                  if (agreed) {
                    window.open(downloadUrl, "_blank", "noopener,noreferrer");
                    setOpen(false);
                  }
                }}
              >
                <Download className="h-4 w-4" />
                Download
              </Button>
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}
