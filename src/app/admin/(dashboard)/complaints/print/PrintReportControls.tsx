"use client";

export function PrintReportControls({ includeNotes }: { includeNotes: boolean }) {
  return (
    <div className="complaint-print-controls">
      <label>
        <input
          type="checkbox"
          checked={includeNotes}
          onChange={(event) => {
            const url = new URL(window.location.href);
            if (event.target.checked) url.searchParams.set("includeNotes", "true");
            else url.searchParams.delete("includeNotes");
            window.location.href = url.toString();
          }}
        />
        Include administrative notes
      </label>
      <button type="button" onClick={() => window.print()}>
        Print report
      </button>
    </div>
  );
}
