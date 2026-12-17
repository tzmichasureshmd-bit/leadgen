"use client";
export default function QueryBox({ queries = [], onRemove, onClearAll, disabled = false, label = "Total Queries" }) {
  return (
    <div className="col-span-12">
      <div className="flex justify-between items-center mb-1">
        <h3 className="ti-form-select-label mb-0">{label} <b>{queries.length}</b></h3>
      </div>
      <div className={`border-gray-200 ${queries.length ? "bg-white" : "bg-gray-100"} p-2 min-h-10 h-28 resize-y overflow-auto queryBoxScrollbar border rounded-sm grid grid-cols-1 ${queries.length > 1 ? "md:grid-cols-2 lg:grid-cols-3" : ""} items-center gap-1`}>
        {queries.map((q, i) => {
          const lbl = typeof q === "object" ? `${q.keyword} in ${q.city}` : q;
          return (
            <span key={i} className={`inline-flex rounded-sm items-center justify-between capitalize border border-indigo-200 ${queries.length < 2 ? "w-fit" : ""}`} style={{ fontSize: "11px" }}>
              <span title={lbl} className="p-1 pl-2 inline-block truncate max-w-[180px]">{lbl}</span>
              <button className="py-1 px-2 rounded-r-sm bg-indigo-100 hover:text-white hover:bg-indigo-500 duration-200" onClick={() => onRemove(i)} disabled={disabled}>
                <i className="ri-close-line" />
              </button>
            </span>
          );
        })}
        {queries.length > 1 && (
          <div className="w-20 flex items-center">
            <button className="p-1 px-2 rounded-sm text-xs border border-indigo-500 hover:text-white hover:bg-indigo-500" onClick={onClearAll} disabled={disabled}>
              Clear all
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
