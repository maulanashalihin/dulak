import type { ReactNode } from "react";
import { Input } from "@/components/motion/input";

/** beUI-backed field: label + animated input + inline validation error. */
export default function Field({
  id,
  label,
  error,
  reserveErrorLine = false,
  leftIcon,
  rightIcon,
  ...rest
}: {
  id: string;
  label: string;
  error?: unknown;
  /** Reserve an empty error line (shift-free validation). Default: false —
   *  leaving it on inflates every field gap by a blank 16px line. */
  reserveErrorLine?: boolean;
  leftIcon?: ReactNode;
  rightIcon?: ReactNode;
  [key: string]: unknown;
}) {
  const message =
    typeof error === "string" ? error : error ? String(error) : undefined;
  return (
    <div className="mb-4">
      <Input
        id={id}
        label={label}
        error={message}
        reserveErrorLine={reserveErrorLine}
        leftIcon={leftIcon}
        rightIcon={rightIcon}
        {...rest}
      />
    </div>
  );
}
