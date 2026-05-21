import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Navbar from "./components/Navbar";
import Home from "./components/Home";
import Klienci from "./components/Klienci";
import Maszyny from "./components/Maszyny";
import Wypozyczenia from "./components/Wypozyczenia";
import Logs from "./components/Logs";
import Login from "./components/Login";
import ProtectedRoute from "./components/ProtectedRoute";

export default function App() {
    const [widok, setWidok] = useState("home");
    const [status, setStatus] = useState("Łączenie z backendem...");

    useEffect(() => {
        fetch("/api/hello")
            .then((res) => res.json())
            .then((data) => setStatus(data.message))
            .catch(() => setStatus("Błąd połączenia z backendem"));
    }, []);

    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<Login />} />
                <Route
                    path="/*"
                    element={
                        <ProtectedRoute>
                            <Navbar />
                            {widok === "home" && (
                                <Home
                                    status={status}
                                    onGoToKlienci={() => setWidok("klienci")}
                                    onGoToMaszyny={() => setWidok("maszyny")}
                                    onGoToWypozyczenia={() => setWidok("wypozyczenia")}
                                    onGoToLogs={() => setWidok("logs")}
                                
                                />
                            )}

                            {widok === "klienci" && (
                                <Klienci status={status} onBack={() => setWidok("home")} />
                            )}

                            {widok === "maszyny" && (
                                <Maszyny status={status} onBack={() => setWidok("home")} />
                            )}

                            {widok === "wypozyczenia" && (
                                <Wypozyczenia status={status} onBack={() => setWidok("home")} />
                            )}

                            {widok === "logs" && (
                                <Logs status={status} onBack={() => setWidok("home")} />
                            )}
                        </ProtectedRoute>
                    }
                />
            </Routes>
        </BrowserRouter>
    );
}