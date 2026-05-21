import { useState, useEffect } from "react";
import { fetchWithAuth } from '../utils/api';

export default function Logs({ onBack }) {
    const [logs, setLogs] = useState([]);
    const [limit, setLimit] = useState(50);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const fetchLogs = async () => {
        setLoading(true);
        setError("");
        try {
            const data = await fetchWithAuth(`/api/logs/recent?limit=${limit}`);
            setLogs(data || []);
        } catch (err) {
            setError("Nie udało się pobrać logów: " + err.message);
            console.error("Błąd pobierania logów:", err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const handleLimitChange = (e) => {
        setLimit(parseInt(e.target.value));
    };

    const handleRefresh = () => {
        fetchLogs();
    };

    return (
        <div className="container mt-5 pt-5">
            <h2>Logi systemu</h2>

            {/* Kontrolki */}
            <div className="row mb-4">
                <div className="col-md-4">
                    <label htmlFor="limitSelect" className="form-label">
                        Liczba logów do wyświetlenia:
                    </label>
                    <select
                        id="limitSelect"
                        className="form-select"
                        value={limit}
                        onChange={handleLimitChange}
                    >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                        <option value={200}>200</option>
                    </select>
                </div>
                <div className="col-md-2 d-flex align-items-end">
                    <button
                        className="btn btn-primary w-100"
                        onClick={handleRefresh}
                        disabled={loading}
                    >
                        {loading ? "Ładowanie..." : "Odśwież"}
                    </button>
                </div>
            </div>

            {/* Komunikat błędu */}
            {error && (
                <div className="alert alert-danger alert-dismissible fade show">
                    {error}
                    <button
                        type="button"
                        className="btn-close"
                        onClick={() => setError("")}
                    ></button>
                </div>
            )}

            {/* Tabela logów */}
            {loading ? (
                <div className="text-center">
                    <div className="spinner-border" role="status">
                        <span className="visually-hidden">Ładowanie...</span>
                    </div>
                </div>
            ) : logs.length > 0 ? (
                <div className="table-responsive">
                    <table className="table table-striped table-sm">
                        <thead>
                            <tr>
                                <th>Czas</th>
                                <th>Typ</th>
                                <th>Wiadomość</th>
                                <th>Szczegóły</th>
                            </tr>
                        </thead>
                        <tbody>
                            {logs.map((log, idx) => (
                                <tr key={idx}>
                                    <td className="text-nowrap">
                                        {new Date(log.timestamp).toLocaleString("pl-PL")}
                                    </td>
                                    <td>
                                        <span
                                            className={`badge ${
                                                log.level === "Error"
                                                    ? "bg-danger"
                                                    : log.level === "Warning"
                                                    ? "bg-warning"
                                                    : "bg-info"
                                            }`}
                                        >
                                            {log.level}
                                        </span>
                                    </td>
                                    <td>{log.message}</td>
                                    <td>
                                        {log.details && (
                                            <details>
                                                <summary>Pokaż</summary>
                                                <pre
                                                    style={{
                                                        fontSize: "0.85rem",
                                                        maxHeight: "200px",
                                                        overflow: "auto"
                                                    }}
                                                >
                                                    {JSON.stringify(log.details, null, 2)}
                                                </pre>
                                            </details>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            ) : (
                <div className="alert alert-info">Brak logów do wyświetlenia</div>
            )}

            {/* Przycisk powrotu */}
            <button className="btn btn-secondary mt-4" onClick={onBack}>
                Powrót
            </button>
        </div>
    );
}