"use client";

import { useEffect, useRef } from "react";
import { useSearchParams } from "next/navigation";
import { toast } from "sonner";

export function ToastFromSearchParams() {
  const searchParams = useSearchParams();
  const keyRef = useRef<string | null>(null);
  const success = searchParams.get("success");
  const error = searchParams.get("error");
  const key = `${success ?? ""}|${error ?? ""}`;

  useEffect(() => {
    if (keyRef.current === key) return;
    keyRef.current = key;

    if (success) toast.success(success);
    if (error) toast.error(error);
  }, [error, key, success]);

  return null;
}
