import React, { useState, useEffect } from "react";
import { RefreshCcw } from "lucide-react";
import DataTable, { Column } from "../../components/DataTable/DataTable";
import DatePicker from "../../components/DatePicker/DatePicker";
import Checkbox from "../../components/Checkbox/Checkbox";
import styles from "./GeneralLedgerPage.module.css";
import { api } from "../../utils/apiFetch";

interface LedgerEntry {
  id: number;
  date: string;
  glCode: string;
  accountName: string;
  description: string;
  remarks: string;
  beginningBalance: number;
  debitAmount: number;
  creditAmount: number;
  endingBalance: number;
  level: number;
}

const GeneralLedgerPage: React.FC = () => {
  const [data, setData] = useState<LedgerEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Default to a date found in sample data (December 31, 2017)
  const [selectedDate, setSelectedDate] = useState("2017-12-31");

  const [includeZero, setIncludeZero] = useState<boolean>(() => {
    const saved = localStorage.getItem("ledger_include_zero");
    return saved === null ? true : saved === "true";
  });

  const [showIndentation, setShowIndentation] = useState<boolean>(() => {
    const saved = localStorage.getItem("ledger_show_indentation");
    return saved === null ? true : saved === "true";
  });

  const filteredData = React.useMemo(() => {
    if (includeZero) return data;
    return data.filter((item) => item.debitAmount !== 0 || item.creditAmount !== 0);
  }, [data, includeZero]);

  const fetchData = (date: string) => {
    setLoading(true);
    setError(null);
    api
      .get(`/api/ledger?date=${date}`)
      .then((data) => {
        setData(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch((err: any) => {
        console.error("Failed to fetch ledger:", err);
        setError(err.message || "Failed to load ledger data");
        setData([]);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const handleDateChange = (newDate: string) => {
    setSelectedDate(newDate);
  };

  const formatGLCode = (code: string) => {
    if (!code) return "";
    const parts = [];
    for (let i = 0; i < code.length; i += 2) {
      parts.push(code.substring(i, i + 2));
    }
    return parts.join("-");
  };

  const columns: Column<LedgerEntry>[] = [
    {
      header: "Date",
      accessor: (item) => new Date(item.date).toLocaleDateString(),
      width: "70px",
    },
    {
      header: "GL Code",
      accessor: (item) => formatGLCode(item.glCode),
      tooltip: (item) => `Full Code: ${item.glCode}`,
      cellStyle: { fontWeight: 600 },
      width: "180px",
    },
    {
      header: "Account Name",
      accessor: (item) => {
        const indentation = showIndentation ? item.level * 16 : 0;
        return (
          <div
            style={{
              paddingLeft: `${indentation}px`,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              width: "100%",
            }}
          >
            {item.accountName}
          </div>
        );
      },
      tooltip: (item) => item.accountName,
      cellStyle: { maxWidth: "340px" },
      width: "340px",
    },
    {
      header: "Opening Balance",
      accessor: (item) =>
        `₱${item.beginningBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      align: "right",
      cellStyle: { color: "var(--text-muted)", fontWeight: 500 },
    },
    {
      header: "Debit",
      accessor: (item) =>
        `₱${item.debitAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      align: "right",
      cellStyle: { color: "var(--dr-text)", fontWeight: 600 },
    },
    {
      header: "Credit",
      accessor: (item) =>
        `₱${item.creditAmount.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      align: "right",
      cellStyle: { color: "var(--cr-text)", fontWeight: 600 },
    },
    {
      header: "Balance",
      accessor: (item) =>
        `₱${item.endingBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      align: "right",
      cellStyle: { fontWeight: 700 },
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>General Ledger</h1>
          <p>Consolidated record of all financial transactions and accounts.</p>
        </div>
      </div>

      <div className={styles.filterBar}>
        <div className={styles.leftControls}>
          <div className={styles.filterGroup}>
            <label className={styles.filterLabel}>Transaction Date</label>
            <DatePicker
              value={selectedDate}
              onValueChange={handleDateChange}
              iconVariant="primary"
            />
          </div>

          <div className={styles.filterGroup} style={{ width: "auto" }}>
            <label className={styles.filterLabel}>&nbsp;</label>
            <button
              className={styles.refreshBtn}
              onClick={() => fetchData(selectedDate)}
              disabled={loading}
            >
              <RefreshCcw size={14} className={loading ? styles.spin : ""} />
              Refresh
            </button>
          </div>
        </div>
        <div className={styles.filterGroup}>
          <div className={styles.preferenceContainer}>
            <Checkbox
              label="Show Zero Transaction"
              checked={includeZero}
              onChange={(val) => {
                setIncludeZero(val);
                localStorage.setItem("ledger_include_zero", String(val));
              }}
            />
            <Checkbox
              label="Show indentation"
              checked={showIndentation}
              onChange={(val) => {
                setShowIndentation(val);
                localStorage.setItem("ledger_show_indentation", String(val));
              }}
            />
          </div>
        </div>
      </div>

      <div className={styles.tableCard}>
        <DataTable
          columns={columns}
          data={filteredData}
          loading={loading}
          keyExtractor={(item) => `${item.id}-${item.glCode}`}
          rowsPerPage={50}
          rowsPerPageOptions={[50, 100, 200, "All"]}
          emptyMessage={error ? `Error: ${error}` : "No ledger entries found for this date."}
        />
      </div>
    </div>
  );
};

export default GeneralLedgerPage;
