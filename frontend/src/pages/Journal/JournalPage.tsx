import React, { useState, useEffect } from "react";
import { Plus, Filter } from "lucide-react";
import DataTable, { Column } from "../../components/DataTable/DataTable";
import { api } from "../../utils/apiFetch";

interface JournalEntry {
  ticketNo: string;
  glCode: string;
  accountName: string;
  debitAmount: number;
  creditAmount: number;
}

interface JournalPageProps {
  showToast?: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

const JournalPage: React.FC<JournalPageProps> = ({ showToast }) => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchJournalEntries();
  }, []);

  const fetchJournalEntries = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get("/api/journal");
      setEntries(Array.isArray(data) ? data : []);
    } catch (err: any) {
      console.error("Failed to fetch journal entries:", err);
      setError(err.message || "Failed to load journal entries");
      setEntries([]);
    } finally {
      setLoading(false);
    }
  };

  const notifyNotAvailable = () => {
    showToast?.(
      "Feature Unavailable",
      "Manual Journal Entries are not yet available in the preview version.",
      "info",
    );
  };

  const formatCurrency = (amount: number) => {
    return amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
  };

  const columns: Column<JournalEntry>[] = [
    {
      header: "Ticket No",
      accessor: "ticketNo",
    },
    {
      header: "GL Code",
      accessor: "glCode",
    },
    {
      header: "Account Name",
      accessor: "accountName",
      cellStyle: { fontWeight: 500 },
    },
    {
      header: "Debit Amount",
      accessor: (item: JournalEntry) => (
        <span
          style={{
            fontWeight: 600,
            color: item.debitAmount > 0 ? "var(--dr-text)" : "inherit",
          }}
        >
          {formatCurrency(item.debitAmount)}
        </span>
      ),
      align: "right",
    },
    {
      header: "Credit Amount",
      accessor: (item: JournalEntry) => (
        <span
          style={{
            fontWeight: 600,
            color: item.creditAmount > 0 ? "var(--cr-text)" : "inherit",
          }}
        >
          {formatCurrency(item.creditAmount)}
        </span>
      ),
      align: "right",
    },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Journal Entries</h1>
          <p>Record and review daily financial transactions.</p>
        </div>
        <div style={{ display: "flex", gap: "0.75rem" }}>
          <button className="btn-outline" onClick={notifyNotAvailable}>
            <Filter size={14} /> Filter
          </button>
          <button className="btn-action" onClick={notifyNotAvailable}>
            <Plus size={16} /> New Entry
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={entries}
        loading={loading}
        rowsPerPage={50}
        rowsPerPageOptions={[50, 100, 200, "All"]}
        keyExtractor={(item: JournalEntry) => `${item.glCode}-${entries.indexOf(item)}`}
        emptyMessage={error ? `Error: ${error}` : "No journal entries found."}
      />
    </div>
  );
};

export default JournalPage;
