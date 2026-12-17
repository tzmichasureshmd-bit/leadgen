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
            "& .MuiDataGrid-columnHeaders": { backgroundColor: "#f8fafc", fontWeight: 700, fontSize: 12 },
            "& .MuiDataGrid-cell": { fontSize: 12 },
            "& .MuiDataGrid-row:hover": { backgroundColor: "#f1f5f9" },
          }}
        />
      </div>
    </div>
  );
}
