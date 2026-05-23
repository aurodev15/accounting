import React, { useState } from "react";
import styles from "./DataTable.module.css";
import Tooltip from "../Tooltip/Tooltip";

export interface Column<T> {
  header: string;
  accessor: keyof T | ((item: T) => React.ReactNode);
  align?: "left" | "center" | "right";
  className?: string;
  width?: string;
  cellStyle?: React.CSSProperties;
  headerStyle?: React.CSSProperties;
  tooltip?: (item: T) => string;
}

interface DataTableProps<T> {
  columns: Column<T>[];
  data: T[];
  onRowClick?: (item: T) => void;
  loading?: boolean;
  emptyMessage?: string;
  keyExtractor: (item: T) => string | number;
  rowsPerPage?: number;
  rowsPerPageOptions?: (number | "All")[];
}

const DataTable = <T extends object>({
  columns,
  data,
  onRowClick,
  loading,
  emptyMessage = "No data found.",
  keyExtractor,
  rowsPerPage,
  rowsPerPageOptions,
}: DataTableProps<T>) => {
  const safeData = Array.isArray(data) ? data : [];
  
  const [currentPage, setCurrentPage] = useState(1);
  const [pageInput, setPageInput] = useState("1");
  const [currentRowsPerPage, setCurrentRowsPerPage] = useState<number | "All">(
    () => {
      const saved = localStorage.getItem("global_datatable_rows_per_page");
      if (saved) {
        if (saved === "All") return "All";
        const num = Number(saved);
        if (!isNaN(num)) return num;
      }
      return rowsPerPageOptions && rowsPerPageOptions.length > 0 
        ? rowsPerPageOptions[0] 
        : (rowsPerPage || "All");
    }
  );
  
  const bottomPaginationRef = React.useRef<HTMLDivElement>(null);
  const [isBottomVisible, setIsBottomVisible] = useState(true);

  React.useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsBottomVisible(entry.isIntersecting);
      },
      { root: null, threshold: 0 }
    );
    if (bottomPaginationRef.current) {
      observer.observe(bottomPaginationRef.current);
    }
    return () => observer.disconnect();
  }, [safeData.length, currentRowsPerPage]);

  const computedRowsPerPageOptions = React.useMemo(() => {
    if (!rowsPerPageOptions) return undefined;
    return rowsPerPageOptions.map((opt) =>
      opt === "All" && safeData.length > 1000 ? 10000 : opt
    );
  }, [rowsPerPageOptions, safeData.length]);

  const displayRowsPerPage = React.useMemo(() => {
    if (currentRowsPerPage === "All" && safeData.length > 1000) {
      return 10000;
    }
    if (
      currentRowsPerPage === 10000 &&
      safeData.length <= 1000 &&
      rowsPerPageOptions?.includes("All") &&
      !rowsPerPageOptions?.includes(10000)
    ) {
      return "All";
    }
    return currentRowsPerPage;
  }, [currentRowsPerPage, safeData.length, rowsPerPageOptions]);

  const actualRowsPerPage =
    displayRowsPerPage === "All" ? safeData.length || 1 : (displayRowsPerPage as number);

  const totalPages =
    actualRowsPerPage > 0 && safeData.length > 0
      ? Math.ceil(safeData.length / actualRowsPerPage)
      : 1;

  const startIndex = actualRowsPerPage > 0 ? (currentPage - 1) * actualRowsPerPage : 0;
  const paginatedData = actualRowsPerPage > 0
    ? safeData.slice(startIndex, startIndex + actualRowsPerPage)
    : safeData;

  const handlePageChange = (page: number) => {
    const p = Math.max(1, Math.min(page, totalPages));
    setCurrentPage(p);
    setPageInput(p.toString());
  };

  React.useEffect(() => {
    setCurrentPage(1);
    setPageInput("1");
  }, [displayRowsPerPage, safeData.length]);

  const renderPagination = (isFloating: boolean) => {
    const showPagination = rowsPerPage || (rowsPerPageOptions && rowsPerPageOptions.length > 0);
    if (!showPagination || safeData.length === 0) return null;

    return (
      <div
        className={`${styles.pagination} ${isFloating ? styles.paginationFloating : ""}`}
        ref={!isFloating ? bottomPaginationRef : null}
        style={isFloating && isBottomVisible ? { display: 'none' } : {}}
      >
        <div className={styles.paginationSettings}>
          {computedRowsPerPageOptions && (
            <div className={styles.rowsPerPage}>
              <label>Rows per page:</label>
              <select
                value={displayRowsPerPage}
                onChange={(e) => {
                  const val = e.target.value;
                  const newRows = val === "All" ? "All" : Number(val);
                  setCurrentRowsPerPage(newRows);
                  localStorage.setItem("global_datatable_rows_per_page", val);
                }}
                className={styles.rowsSelect}
              >
                {computedRowsPerPageOptions.map((opt) => (
                  <option key={opt} value={opt}>{opt}</option>
                ))}
              </select>
            </div>
          )}
          <div className={styles.paginationInfo}>
            Showing {safeData.length === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + actualRowsPerPage, safeData.length)} of{" "}
            {safeData.length} entries
          </div>
        </div>
        
        <div className={styles.paginationControls}>
          <button
            className={styles.pageBtn}
            disabled={currentPage === 1}
            onClick={() => handlePageChange(currentPage - 1)}
          >
            Previous
          </button>
          <div className={styles.pageIndicator}>
            Page{" "}
            <input 
              type="number" 
              className={styles.pageInput}
              value={pageInput}
              onChange={(e) => setPageInput(e.target.value)}
              onBlur={() => {
                let p = parseInt(pageInput, 10);
                if (isNaN(p)) p = currentPage;
                handlePageChange(p);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.currentTarget.blur();
                }
              }}
              min={1}
              max={totalPages}
            />{" "}
            of {totalPages}
          </div>
          <button
            className={styles.pageBtn}
            disabled={currentPage === totalPages}
            onClick={() => handlePageChange(currentPage + 1)}
          >
            Next
          </button>
        </div>
      </div>
    );
  };
  return (
    <div className={styles.dataTableContainer}>
      {loading ? (
        <div className={styles.tableLoading}>
          <div className={styles.spinner}></div>
          <span>Loading data...</span>
        </div>
      ) : (
        <table className={styles.dataTable}>
          <thead>
            <tr>
              {columns.map((col, idx) => (
                <th
                  key={idx}
                  style={{
                    textAlign: col.align || "left",
                    width: col.width,
                    ...col.headerStyle,
                  }}
                  className={col.className}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((item) => (
              <tr
                key={keyExtractor(item)}
                onClick={() => onRowClick?.(item)}
                className={`${onRowClick ? styles.clickableRow : ""} ${styles.tableRow}`}
              >
                {columns.map((col, idx) => (
                  <td
                    key={idx}
                    style={{
                      textAlign: col.align || "left",
                      ...col.cellStyle,
                    }}
                    className={`${col.className} ${styles.tableCell}`}
                  >
                    <Tooltip
                      text={(() => {
                        if (col.tooltip) return col.tooltip(item);
                        const val =
                          typeof col.accessor === "function"
                            ? col.accessor(item)
                            : item[col.accessor];
                        return typeof val === "string" ||
                          typeof val === "number"
                          ? val.toString()
                          : "";
                      })()}
                    >
                      {typeof col.accessor === "function"
                        ? col.accessor(item)
                        : (item[col.accessor] as React.ReactNode)}
                    </Tooltip>
                  </td>
                ))}
              </tr>
            ))}
            {safeData.length === 0 && (
              <tr>
                <td colSpan={columns.length} className={styles.tableEmpty}>
                  {emptyMessage}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}

      {renderPagination(false)}
      {renderPagination(true)}
    </div>
  );
};

export default DataTable;
