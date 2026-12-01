export const requestKinds = ["all","quotation","appointment","enquiry"] as const;
export const statuses = ["pending","in_progress","confirmed","rescheduled","completed","cancelled","closed","declined"] as const;
export const appointmentStatuses = ["pending","confirmed","rescheduled","completed","cancelled"];
export const leadStatuses = ["pending","in_progress","closed","declined"];
export function leadSearch(input: string | null | undefined) {
  return (input ?? "").normalize("NFKC").replace(/[^\p{L}\p{N}@+. -]/gu,"").trim().slice(0,90);
}
export function csvCell(input: unknown) {
  let value = String(input ?? "");
  if (/^[\s\uFEFF]*[=+@-]|^[\t\r\n]/u.test(value)) value = "'"+value;
  return '"'+value.replaceAll('"','""')+'"';
}

