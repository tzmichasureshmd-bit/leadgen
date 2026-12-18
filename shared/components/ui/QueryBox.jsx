"use client";
export default function QueryBox({ queries = [], onRemove, onClearAll, disabled = false, label = "Total Queries" }) {
  return (
    <div className="col-span-12">
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 4 }}>
        <h3 className="ti-form-select-label" style={{ marginBottom: 0 }}>{label} <b>{queries.length}</b></h3>
      </div>
      <div style={{
        border: "1px solid var(--eg-border)",
        background: queries.length ? "var(--eg-elevated)" : "var(--eg-card-bg)",
        padding: 8, minHeight: 40, height: 112,
        overflowY: "auto", borderRadius: "var(--r-sm)",
        display: "flex", flexWrap: "wrap", gap: 4, alignContent: "flex-start",
        transition: "background .25s, border-color .25s",
      }}>
        {queries.map((q, i) => {
          const lbl = typeof q === "object" ? `${q.keyword} in ${q.city}` : q;
          return (
            <span key={i} style={{
              display: "inline-flex", alignItems: "center",
              background: "var(--eg-accent-dim)",
              border: "1px solid var(--eg-primary)",
              borderRadius: "var(--r-pill)",
              fontSize: 11, color: "var(--eg-primary)",
              overflow: "hidden", maxWidth: 220,
            }}>
              <span title={lbl} style={{ padding: "3px 8px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", textTransform: "capitalize" }}>{lbl}</span>
              <button
                onClick={() => onRemove(i)}
                disabled={disabled}
                style={{
                  padding: "3px 7px",
                  background: "var(--eg-primary)",
                  border: "none", color: "#fff",
                  cursor: disabled ? "not-allowed" : "pointer",
                  fontSize: 12, lineHeight: 1,
                  flexShrink: 0,
                }}
              >
                <i className="ri-close-line" />
              </button>
            </span>
          );
        })}
        {queries.length > 1 && (
          <button
            onClick={onClearAll}
            disabled={disabled}
            style={{
              padding: "3px 10px",
              border: "1px solid var(--eg-error)",
              borderRadius: "var(--r-pill)",
              background: "none",
              color: "var(--eg-error)",
              fontSize: 11, cursor: "pointer",
              transition: "background .15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "var(--eg-error)"; e.currentTarget.style.color = "#fff"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "none"; e.currentTarget.style.color = "var(--eg-error)"; }}
          >
            Clear all
          </button>
        )}
      </div>
    </div>
  );
}
