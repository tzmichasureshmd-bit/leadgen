"use client";
import { DataGrid } from "@mui/x-data-grid";

export default function DataTable({ columns = [], data = [], clearData, progressStatus = {} }) {
  const { isScraping, isExtracting } = progressStatus;
  return (
    <div className="box-body p-0">
      {data.length > 0 && (
        <div className="px-4 pt-2 flex justify-end">
          <button onClick={() => { if (window.confirm("Clear all records?")) clearData?.(); }}
            className="text-xs text-red-500 hover:underline flex items-center gap-1">
            <i className="ri-delete-bin-line" /> Clear All
          </button>
        </div>
      )}
      <div style={{ width: "100%", minHeight: 400 }}>
        <DataGrid
          rows={data.map((r, i) => ({ id: r.id ?? i, ...r }))}
          columns={columns}
          pageSizeOptions={[25, 50, 100]}
          initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
          loading={(isScraping || isExtracting) && data.length === 0}
          disableRowSelectionOnClick
          density="compact"
          sx={{
            border: "none",
            fontFamily: "'Inter', -apple-system, sans-serif",
            "& .MuiDataGrid-columnHeaders": {
              backgroundColor: "var(--eg-elevated)",
              fontWeight: 700, fontSize: 12,
              borderColor: "var(--eg-border)",
            },
            "& .MuiDataGrid-columnHeaderTitle": {
              color: "var(--eg-text-3)",
              fontWeight: 700, fontSize: 11,
              textTransform: "uppercase", letterSpacing: ".04em",
            },
            "& .MuiDataGrid-cell": {
              fontSize: 12,
              color: "var(--eg-text-2)",
              borderColor: "var(--eg-border-2)",
            },
            "& .MuiDataGrid-row": { backgroundColor: "var(--eg-card-bg)" },
            "& .MuiDataGrid-row:hover": { backgroundColor: "var(--eg-card-hover)" },
            "& .MuiDataGrid-footerContainer": {
              backgroundColor: "var(--eg-elevated)",
              borderColor: "var(--eg-border)",
              color: "var(--eg-text-2)",
            },
            "& .MuiTablePagination-root": { color: "var(--eg-text-2)" },
            "& .MuiTablePagination-displayedRows": { color: "var(--eg-text-2)" },
            "& .MuiTablePagination-select": { color: "var(--eg-text-2)" },
            "& .MuiIconButton-root": { color: "var(--eg-text-3)" },
            "& .MuiIconButton-root.Mui-disabled": { color: "var(--eg-border)" },
            "& .MuiCheckbox-root": { color: "var(--eg-text-3)" },
            "& .MuiCheckbox-root.Mui-checked": { color: "var(--eg-primary)" },
            "& .MuiDataGrid-virtualScroller": { backgroundColor: "var(--eg-card-bg)" },
            "& .MuiDataGrid-overlay": { backgroundColor: "var(--eg-card-bg)", color: "var(--eg-text-3)" },
            "& .MuiLinearProgress-root": { backgroundColor: "var(--eg-border)" },
            "& .MuiLinearProgress-bar": { backgroundColor: "var(--eg-primary)" },
          }}
        />
      </div>
    </div>
  );
}
