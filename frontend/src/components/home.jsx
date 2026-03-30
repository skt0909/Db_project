import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import FileUpload from "./fileupload";

function Home() {
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    const fetchFiles = useCallback(async () => {
        try {
            const res = await api.get("/api/files/v1/");
            setFiles(res.data);
        } catch (err) {
            console.error("Failed to fetch files:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        fetchFiles();
    }, [fetchFiles]);

    const getFileName = (url) => {
        try {
            return decodeURIComponent(url.split("/").pop());
        } catch {
            return url;
        }
    };

    const formatDate = (iso) =>
        new Date(iso).toLocaleString(undefined, {
            dateStyle: "medium",
            timeStyle: "short",
        });

    return (
        <div style={styles.page}>
            <div style={styles.header}>
                <h1 style={styles.title}>My Files</h1>
                <button
                    className="form-button"
                    style={styles.logoutBtn}
                    onClick={() => navigate("/logout")}
                >
                    Logout
                </button>
            </div>

            <FileUpload onUploadSuccess={fetchFiles} />

            <div style={styles.card}>
                <h2 style={styles.heading}>Uploaded Files</h2>
                {loading ? (
                    <p style={styles.muted}>Loading…</p>
                ) : files.length === 0 ? (
                    <p style={styles.muted}>No files uploaded yet.</p>
                ) : (
                    <table style={styles.table}>
                        <thead>
                            <tr>
                                <th style={styles.th}>File Name</th>
                                <th style={{ ...styles.th, width: 180 }}>Uploaded At</th>
                            </tr>
                        </thead>
                        <tbody>
                            {files.map((f) => (
                                <tr key={f.id} style={styles.tr}>
                                    <td style={styles.td}>{getFileName(f.file)}</td>
                                    <td style={{ ...styles.td, color: "#666" }}>{formatDate(f.uploaded_at)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    );
}

const styles = {
    page: {
        maxWidth: 640,
        margin: "40px auto",
        padding: "0 16px",
        fontFamily: "sans-serif",
    },
    header: {
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
    },
    title: { margin: 0, fontSize: 24 },
    logoutBtn: { width: "auto", margin: 0, padding: "8px 20px" },
    card: {
        background: "#fff",
        borderRadius: 8,
        boxShadow: "0 4px 6px rgba(0,0,0,0.1)",
        padding: "24px 32px",
    },
    heading: { marginTop: 0, marginBottom: 16, fontSize: 18 },
    muted: { color: "#888", fontStyle: "italic" },
    table: { width: "100%", borderCollapse: "collapse" },
    th: {
        textAlign: "left",
        padding: "8px 12px",
        borderBottom: "2px solid #e0e0e0",
        fontSize: 13,
        color: "#555",
        fontWeight: 600,
    },
    td: { padding: "10px 12px", borderBottom: "1px solid #f0f0f0", fontSize: 14 },
    tr: {},
};

export default Home;
