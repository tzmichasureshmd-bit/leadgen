export const downloadCSV = (data, fileName, headers = null) => {
  if (!data?.length) return;
  const keys = headers ? headers.map(h => h.key) : Object.keys(data[0]);
  const labels = headers ? headers.map(h => `"${h.label}"`) : keys.map(k => `"${k}"`);
  const esc = v => {
    const s = (v === null || v === undefined || v === "") ? "N/A" : Array.isArray(v) && !v.length ? "N/A" : typeof v === "object" ? JSON.stringify(v) : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const rows = data.map(r => keys.map(k => esc(r[k])).join(","));
  const csv = [labels.join(","), ...rows].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${fileName}.csv`;
  document.body.appendChild(a); a.click();
  document.body.removeChild(a); URL.revokeObjectURL(url);
};
