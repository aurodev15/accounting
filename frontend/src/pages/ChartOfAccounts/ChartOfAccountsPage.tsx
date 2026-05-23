import React, { useState, useEffect } from "react";
import {
  Plus,
  ChevronRight,
  ChevronDown,
  Folder,
  FileText,
  Search,
} from "lucide-react";
import Tooltip from "../../components/Tooltip/Tooltip";
import DataTable, { Column } from "../../components/DataTable/DataTable";
import Checkbox from "../../components/Checkbox/Checkbox";
import styles from "./ChartOfAccountsPage.module.css";
import { api } from "../../utils/apiFetch";
import Button from "../../components/Button/Button";

interface Account {
  glcode: string;
  shortDesc: string;
  accountName: string;
  classAccount: string;
  type: string;
  nature: string;
  status: string;
  level: number;
  parent: string;
  children?: Account[];
}

interface ChartOfAccountsPageProps {
  showToast?: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

const ChartOfAccountsPage: React.FC<ChartOfAccountsPageProps> = ({
  showToast,
}) => {
  const notifyNotAvailable = () => {
    showToast?.(
      "Feature Unavailable",
      "Add, Update, and Delete operations for Chart of Accounts are not yet available.",
      "info",
    );
  };
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [showIndentation, setShowIndentation] = useState<boolean>(() => {
    const saved = localStorage.getItem("coa_show_indentation");
    return saved === null ? true : saved === "true";
  });

  useEffect(() => {
    setLoading(true);
    setError(null);
    api.get("/api/coa")
      .then((data) => {
        const tree = buildTree(Array.isArray(data) ? data : []);
        setAccounts(tree);
        setLoading(false);
      })
      .catch((err: any) => {
        console.error("Failed to fetch COA:", err);
        setError(err.message || "Failed to load Chart of Accounts");
        setAccounts([]);
        setLoading(false);
      });
  }, []);

  const getVisibleAccounts = React.useMemo(() => {
    const flatten = (nodes: Account[], result: Account[] = []): Account[] => {
      nodes.forEach((node) => {
        // Search filter logic
        const matchesSearch =
          !searchTerm ||
          node.accountName.toLowerCase().includes(searchTerm.toLowerCase()) ||
          node.glcode.includes(searchTerm);

        const hasMatchingChild = (n: Account): boolean => {
          return (
            n.children?.some(
              (c) =>
                c.accountName
                  .toLowerCase()
                  .includes(searchTerm.toLowerCase()) ||
                c.glcode.includes(searchTerm) ||
                hasMatchingChild(c),
            ) || false
          );
        };

        if (!searchTerm || matchesSearch || hasMatchingChild(node)) {
          result.push(node);
          if (node.children) {
            flatten(node.children, result);
          }
        }
      });
      return result;
    };

    return flatten(accounts);
  }, [accounts, searchTerm]);

  const buildTree = (flatList: Account[]): Account[] => {
    const map: { [key: string]: Account } = {};
    const roots: Account[] = [];

    flatList.forEach((item) => {
      map[item.glcode] = { ...item, children: [] };
    });

    flatList.forEach((item) => {
      const parentCode = item.parent.trim();
      if (parentCode && map[parentCode] && parentCode !== item.glcode) {
        map[parentCode].children?.push(map[item.glcode]);
      } else {
        roots.push(map[item.glcode]);
      }
    });

    return roots;
  };

  const formatGLCode = (code: string) => {
    if (!code) return "";
    const parts = [];
    for (let i = 0; i < code.length; i += 2) {
      parts.push(code.substring(i, i + 2));
    }
    return parts.join("-");
  };

  const columns = React.useMemo<Column<Account>[]>(
    () => [
      {
        header: "Code",
        width: "180px",
        accessor: (acc) => (
          <div className={styles.accountCodeCell} style={{ fontWeight: 600 }}>
            {formatGLCode(acc.glcode)}
          </div>
        ),
        tooltip: (acc) => `Code: ${acc.glcode}`,
      },
      {
        header: "Short Description",
        accessor: "shortDesc",
        width: "130px",
      },
      {
        header: "Account Name",
        accessor: (acc) => {
          const indentation = showIndentation ? acc.level * 16 : 0;
          return (
            <div style={{ paddingLeft: `${indentation}px`, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", width: "100%" }}>
              <span className={styles.accountNameLink}>{acc.accountName}</span>
            </div>
          );
        },
        tooltip: (acc) => acc.accountName,
        cellStyle: { maxWidth: "340px" },
        width: "340px",
      },

      {
        header: "Type",
        accessor: "type",
        width: "100px",
      },
      {
        header: "Nature",
        width: "70px",
        accessor: (acc) => (
          <span
            className={`${styles.naturePill} ${acc.nature.trim().toLowerCase() === "dr" ? styles.natureDr : styles.natureCr}`}
          >
            {acc.nature.trim() === "Dr" ? "Debit" : "Credit"}
          </span>
        ),
      },
      {
        header: "Status",
        width: "100px",
        accessor: (acc) => (
          <span
            className={`${styles.statusPill} ${acc.status.toLowerCase() === "active" ? styles.statusActive : styles.statusInactive}`}
          >
            {acc.status}
          </span>
        ),
      },
    ],
    [showIndentation],
  );


  return (
    <div className="page-container">
      <div className="page-header">
        <div className="page-title">
          <h1>Chart of Accounts</h1>
          <p>Browse and manage your hierarchical financial accounts.</p>
        </div>
        <div className={styles.headerActions}>
          <Checkbox
            label="Show indentation"
            checked={showIndentation}
            onChange={(val) => {
              setShowIndentation(val);
              localStorage.setItem("coa_show_indentation", String(val));
            }}
          />
          <div className={`${styles.searchWrapper} top-bar-search`}>
            <Search size={14} style={{ color: "var(--text-muted)" }} />
            <input
              type="text"
              placeholder="Filter accounts..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Button variant="action" onClick={notifyNotAvailable}>
            <Plus
              size={16}
              style={{ marginBottom: "-3px", marginRight: "4px" }}
            />
            New Account
          </Button>
        </div>
      </div>

      <div className={styles.tableContainer}>
        <DataTable
          columns={columns}
          data={getVisibleAccounts}
          loading={loading}
          keyExtractor={(acc) => acc.glcode}
          rowsPerPage={50}
          rowsPerPageOptions={[50, 100, 200, "All"]}
          emptyMessage={
            error
              ? `Error: ${error}`
              : "No accounts found. Please check your database connection."
          }
        />
      </div>
    </div>
  );
};

export default ChartOfAccountsPage;
