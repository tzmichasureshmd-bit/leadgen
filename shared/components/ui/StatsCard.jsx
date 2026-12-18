"use client";
export default function StatsCard({ icon, label, value }) {
  return (
    <div className="col-span-12 md:col-span-6 xl:col-span-3">
      <div className="box" style={{ transition: "box-shadow .2s, border-color .2s, transform .2s" }}
        onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.borderColor = "var(--eg-primary)"; e.currentTarget.style.boxShadow = "var(--eg-sh-em)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.borderColor = ""; e.currentTarget.style.boxShadow = ""; }}
      >
        <div className="box-body">
          <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
            <div style={{
              width: 44, height: 44, borderRadius: "var(--r-md)",
              background: "var(--eg-accent-dim)",
              display: "flex", alignItems: "center", justifyContent: "center",
              flexShrink: 0,
            }}>
              <span style={{ fontSize: 20, color: "var(--eg-primary)", lineHeight: 1, display: "flex" }}>
                {typeof icon === "string" ? <i className={icon} /> : icon}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", justifyContent: "center" }}>
              <div style={{ fontSize: 11, color: "var(--eg-text-3)", marginBottom: 4, fontWeight: 500 }}>{label}</div>
              <div style={{ fontSize: 22, fontWeight: 700, color: "var(--eg-text-1)", lineHeight: 1 }}>
                {typeof value === "number" ? value.toLocaleString("en-US") : (value ?? 0)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
