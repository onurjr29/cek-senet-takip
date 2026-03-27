export type ActionResult = {
  success?: string;
  error?: string;
};

export function getMessageSearchParams(result: ActionResult) {
  const params = new URLSearchParams();
  if (result.success) params.set("success", result.success);
  if (result.error) params.set("error", result.error);
  return params.toString();
}

export function withMessage(pathname: string, result: ActionResult) {
  const query = getMessageSearchParams(result);
  return query ? `${pathname}?${query}` : pathname;
}
