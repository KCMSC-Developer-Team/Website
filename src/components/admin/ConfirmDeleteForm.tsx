"use client";

export function ConfirmDeleteForm({
  action,
  id,
  message,
  label = "Delete",
  fieldName = "id",
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  message: string;
  label?: string;
  fieldName?: string;
}) {
  return <form action={action} className="mt-4 border-t border-[#eceee7] pt-4" onSubmit={(event) => { if (!window.confirm(message)) event.preventDefault(); }}>
    <input type="hidden" name={fieldName} value={id} />
    <button type="submit" className="rounded-lg border border-red-200 px-4 py-2 text-sm font-semibold text-red-700">{label}</button>
  </form>;
}
