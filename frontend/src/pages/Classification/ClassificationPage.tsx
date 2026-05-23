import React, { useState, useEffect } from "react";
import { NavLink } from "react-router-dom";
import { Plus, Edit2, Trash2, Save, X, User } from "lucide-react";
import DataTable, { Column } from "../../components/DataTable/DataTable";
import styles from "./ClassificationPage.module.css";
import settingsStyles from "../Settings/SettingsPage.module.css";
import { api } from "../../utils/apiFetch";
import Input from "../../components/Input/Input";
import Modal from "../../components/Modal/Modal";
import Dropdown from "../../components/Dropdown/Dropdown";
import Button from "../../components/Button/Button";

interface Classification {
  id: number;
  code: string;
  description: string;
  nature: string;
  insertedBy: number;
  updatedBy: number;
}

interface ClassificationPageProps {
  showToast?: (
    title: string,
    message: string,
    type: "success" | "error" | "info" | "warning",
  ) => void;
}

const ClassificationPage: React.FC<ClassificationPageProps> = ({
  showToast,
}) => {
  const notifyNotAvailable = () => {
    showToast?.(
      "Feature Unavailable",
      "Add, Update, and Delete operations are not yet available for Account Classification.",
      "info",
    );
  };
  const [classifications, setClassifications] = useState<Classification[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Classification | null>(null);
  const [deleteItem, setDeleteItem] = useState<Classification | null>(null);
  const [formData, setFormData] = useState({
    id: 0,
    code: "",
    description: "",
    nature: "Dr",
    insertedBy: 1234, // Mock user ID
    updatedBy: 1234,
  });
  const [formErrors, setFormErrors] = useState<{
    id?: string;
    code?: string;
    description?: string;
  }>({});
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);

  const isDirty = (() => {
    if (!isModalOpen) return false;
    if (editingItem) {
      return (
        formData.id !== editingItem.id ||
        formData.code !== editingItem.code ||
        formData.description !== editingItem.description ||
        formData.nature !== editingItem.nature
      );
    } else {
      const initialId = classifications.length > 0
        ? Math.max(...classifications.map((c) => c.id)) + 1
        : 1;
      return (
        formData.id !== initialId ||
        formData.code !== "" ||
        formData.description !== "" ||
        formData.nature !== "Dr"
      );
    }
  })();

  const fetchClassifications = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get("/api/classifications");
      setClassifications(
        Array.isArray(data) ? data.sort((a, b) => a.id - b.id) : [],
      );
    } catch (err: any) {
      console.error("Failed to fetch classifications:", err);
      setError(err.message || "Failed to load classifications");
      setClassifications([]); // Set to empty array on error to avoid map errors
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClassifications();
  }, []);

  const handleOpenModal = (item?: Classification) => {
    setFormErrors({});
    if (item) {
      setEditingItem(item);
      setFormData({ ...item });
    } else {
      setEditingItem(null);
      setFormData({
        id:
          classifications.length > 0
            ? Math.max(...classifications.map((c) => c.id)) + 1
            : 1,
        code: "",
        description: "",
        nature: "Dr",
        insertedBy: 1234,
        updatedBy: 1234,
      });
    }
    setIsModalOpen(true);
  };

  const handleCloseAttempt = () => {
    if (showDiscardConfirm) {
      return;
    }
    if (isDirty) {
      setShowDiscardConfirm(true);
    } else {
      handleCloseModal();
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    setFormErrors({});
    setShowDiscardConfirm(false);
  };

  const handleConfirmDiscard = () => {
    setShowDiscardConfirm(false);
    handleCloseModal();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingItem
      ? `/api/classifications/${editingItem.id}`
      : "/api/classifications";

    const errors: typeof formErrors = {};

    // Validate ID
    if (!formData.id) {
      errors.id = "Classification ID is required.";
    } else {
      const isIdDuplicate = classifications.some(
        (c) =>
          c.id === formData.id && (!editingItem || c.id !== editingItem.id),
      );
      if (isIdDuplicate) {
        errors.id = "Classification ID already exists.";
      }
    }

    // Validate GL Code
    if (!formData.code.trim()) {
      errors.code = "GL Code is required.";
    } else if (formData.code.trim().length > 3) {
      errors.code = "GL Code must be a less than 3 digit code.";
    }

    // Validate Description
    if (!formData.description.trim()) {
      errors.description = "Description is required.";
    }

    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);

      let message = "Please correct the highlighted errors.";
      if (errors.id) message = errors.id;
      else if (errors.code) message = errors.code;
      else if (errors.description) message = errors.description;

      showToast?.("Validation Error", message, "error");
      return;
    }

    try {
      if (editingItem) {
        await api.put(url, formData);
      } else {
        await api.post(url, formData);
      }

      showToast?.(
        "Success",
        `Classification ${editingItem ? "updated" : "created"} successfully.`,
        "success",
      );
      fetchClassifications();
      handleCloseModal();
    } catch (err: any) {
      console.error("Failed to save classification:", err);
      const errMsg = err.message || "";
      if (
        errMsg.includes("Classification ID") ||
        errMsg.includes("ClassAcctID")
      ) {
        setFormErrors({ id: "Classification ID already exists." });
        showToast?.(
          "Validation Error",
          "Classification ID already exists.",
          "error",
        );
      } else if (
        errMsg.includes("GL Code") ||
        errMsg.includes("ClassAcctCode")
      ) {
        setFormErrors({ code: "GL Code already exists." });
        showToast?.("Validation Error", "GL Code already exists.", "error");
      } else {
        showToast?.(
          "Error Saving",
          errMsg || "Failed to save classification.",
          "error",
        );
      }
    }
  };

  const handleDeleteClick = (item: Classification) => {
    setDeleteItem(item);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteItem) return;
    try {
      await api.delete(`/api/classifications/${deleteItem.id}`);
      showToast?.("Success", "Classification deleted successfully.", "success");
      fetchClassifications();
      setDeleteItem(null);
    } catch (err: any) {
      console.error("Failed to delete classification:", err);
      showToast?.(
        "Error Deleting",
        err.message || "Failed to delete classification.",
        "error",
      );
    }
  };

  const columns: Column<Classification>[] = [
    {
      header: "ID",
      accessor: "id",
      cellStyle: { fontWeight: 600 },
    },
    {
      header: "Code",
      accessor: "code",
      cellStyle: { color: "var(--primary)" },
    },
    {
      header: "Description",
      accessor: "description",
      cellStyle: { fontWeight: 500 },
    },
    {
      header: "Nature",
      accessor: (item) => (
        <span
          className={`${styles.naturePill} ${item.nature === "Dr" ? styles.natureDr : styles.natureCr}`}
        >
          {item.nature === "Dr" ? "Debit" : "Credit"}
        </span>
      ),
    },
    {
      header: "Inserted By",
      accessor: (item) => (
        <div className={styles.userInfo}>
          <User size={12} /> {item.insertedBy}
        </div>
      ),
    },
    {
      header: "Updated By",
      accessor: (item) => (
        <div className={styles.userInfo}>
          <User size={12} /> {item.updatedBy}
        </div>
      ),
    },
    {
      header: "Actions",
      align: "right",
      accessor: (item) => (
        <div className={styles.actions}>
          <Button
            variant="icon"
            onClick={() => handleOpenModal(item)}
          >
            <Edit2 size={14} />
          </Button>
          <Button
            variant="icon-danger"
            onClick={() => handleDeleteClick(item)}
          >
            <Trash2 size={14} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <div className={styles.pageHeader}>
        <div className="page-title">
          <h1>Account Classification</h1>
          <p>Manage top-level account categories and natures.</p>
        </div>
        <Button variant="action" onClick={() => handleOpenModal()}>
          <Plus size={16} /> Add Classification
        </Button>
      </div>

      <DataTable
        columns={columns}
        data={classifications}
        loading={loading}
        keyExtractor={(item) => item.id}
        emptyMessage={error ? `Error: ${error}` : "No classifications found."}
      />

      <form onSubmit={handleSubmit} className="settings-form">
        <Modal
          isOpen={isModalOpen}
          onClose={handleCloseAttempt}
          title={editingItem ? "Edit Classification" : "New Classification"}
          hasUnsavedChanges={isDirty}
          footer={
            <>
              <Button
                variant="outline"
                onClick={handleCloseAttempt}
              >
                Cancel
              </Button>
              <Button type="submit" variant="action">
                <Save size={16} /> {editingItem ? "Update" : "Create"}
              </Button>
            </>
          }
        >
          <div className={styles.modalGrid}>
            <Input
              label="Classification ID"
              value={formData.id}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  id: parseInt(e.target.value) || 0,
                });
                if (formErrors.id) {
                  setFormErrors({ ...formErrors, id: undefined });
                }
              }}
              error={formErrors.id}
              autoComplete="off"
            />
            <Input
              label="GL Code"
              type="text"
              value={formData.code}
              maxLength={3}
              onChange={(e) => {
                setFormData({
                  ...formData,
                  code: e.target.value.toUpperCase(),
                });
                if (formErrors.code) {
                  setFormErrors({ ...formErrors, code: undefined });
                }
              }}
              error={formErrors.code}
              autoComplete="off"
            />
          </div>
          <Input
            label="Description"
            type="text"
            value={formData.description}
            onChange={(e) => {
              setFormData({ ...formData, description: e.target.value });
              if (formErrors.description) {
                setFormErrors({ ...formErrors, description: undefined });
              }
            }}
            error={formErrors.description}
            autoComplete="off"
          />
          <Dropdown
            label="Nature of Account"
            value={formData.nature}
            onChange={(val) => {
              setFormData({ ...formData, nature: val });
            }}
            options={[
              { value: "Dr", label: "Debit (Dr)" },
              { value: "Cr", label: "Credit (Cr)" },
            ]}
          />
        </Modal>
      </form>

      <Modal
        isOpen={!!deleteItem}
        onClose={() => setDeleteItem(null)}
        title="Delete Classification"
      >
        {deleteItem && (
          <>
            <div className={styles.deleteModalBody}>
              <p className={styles.deleteModalText}>
                Are you sure you want to delete the classification{" "}
                <strong>{deleteItem.description}</strong> (Code:{" "}
                <strong>{deleteItem.code}</strong>)?
              </p>
              <p className={styles.deleteModalSubtext}>
                This action cannot be undone. Please ensure no chart of accounts
                reference this classification.
              </p>
            </div>
            <div className={styles.modalFooter}>
              <Button
                variant="outline"
                onClick={() => setDeleteItem(null)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteConfirm}
              >
                <Trash2 size={16} /> Confirm Delete
              </Button>
            </div>
          </>
        )}
      </Modal>

      {/* Discard Changes Confirmation Modal */}
      <Modal
        isOpen={showDiscardConfirm}
        onClose={() => setShowDiscardConfirm(false)}
        title="Discard Unsaved Changes?"
        size="sm"
      >
        <div className={styles.discardModalBody}>
          <p>
            You have unsaved changes. Are you sure you want to discard them?
          </p>
        </div>
        <div className={styles.modalFooter}>
          <Button
            variant="outline"
            onClick={() => setShowDiscardConfirm(false)}
          >
            Cancel
          </Button>
          <Button
            variant="danger"
            onClick={handleConfirmDiscard}
          >
            Discard
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ClassificationPage;
