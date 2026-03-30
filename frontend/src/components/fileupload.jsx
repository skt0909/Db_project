import { useState } from "react";
import api from "../api";

function FileUpload({ onUploadSuccess }) {
    const [selectedFile, setSelectedFile] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [message, setMessage] = useState(null); // { type: "success" | "error", text: string }

    const handleFileChange = (e) => {
        setSelectedFile(e.target.files[0] || null);
        setMessage(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!selectedFile) return;

        const formData = new FormData();
        formData.append("file", selectedFile);

        setUploading(true);
        setMessage(null);

        try {
            await api.post("/api/upload/v1/", formData, {
                headers: { "Content-Type": "multipart/form-data" },
            });
            setMessage({ type: "success", text: `"${selectedFile.name}" uploaded successfully.` });
            setSelectedFile(null);
            e.target.reset();
            if (onUploadSuccess) onUploadSuccess();
        } catch (err) {
            const detail = err.response?.data?.detail || err.message || "Upload failed.";
            setMessage({ type: "error", text: detail });
        } finally {
            setUploading(false);
        }
    };

    return (
        <div style={styles.card}>
            <h2 style={styles.heading}>Upload Excel File</h2>
            <form onSubmit={handleSubmit}>
                <input
                    type="file"
                    accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
                    onChange={handleFileChange}
                    style={styles.fileInput}
                />
                {selectedFile && (
                    <p style={styles.fileName}>Selected: {selectedFile.name}</p>
                )}
                <button
                    type="submit"
                    className="form-button"
                    disabled={!selectedFile || uploading}
                    style={uploading || !selectedFile ? { ...styles.btn, opacity: 0.6, cursor: "not-allowed" } : styles.btn}
                >
                    {uploading ? "Uploading…" : "Upload"}
                </button>
            </form>
            {message && (
                <p style={message.type === "success" ? styles.success : styles.error}>
                    {message.text}
                </p>
            )}
        </div>
    );
}

const styles = {
    card: {
        background: "#fff",
        borderRadius: 8,
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        padding: "24px 32px",
        maxWidth: 480,
        width: "100%",
        marginBottom: 32,
    },
    heading: { marginTop: 0, marginBottom: 16, fontSize: 18 },
    fileInput: { width: "100%", marginBottom: 8 },
    fileName: { fontSize: 13, color: "#555", margin: "4px 0 8px" },
    btn: { width: "100%", marginTop: 8 },
    success: { color: "#2e7d32", marginTop: 12, fontWeight: 500 },
    error: { color: "#c62828", marginTop: 12, fontWeight: 500 },
};

export default FileUpload;
