import { useState, useEffect } from "react";
import { fetchWithAuth } from '../utils/api';

export default function Klienci({ status, onBack }) {
    const [klienci, setKlienci] = useState([]);
    const [nowyKlient, setNowyKlient] = useState({
        imie: "",
        nazwisko: "",
        email: "",
        numerTelefonu: ""
    });

    const fetchKlienci = async () => {
        try {
            const data = await fetchWithAuth('/api/klienci');
            setKlienci(data || []);
        } catch (error) {
            console.error("Błąd pobierania klientów:", error);
        }
    };

    useEffect(() => {
        fetchKlienci();
    }, []);

    const dodajKlienta = async (e) => {
        e.preventDefault();
        try {
            await fetchWithAuth("/api/klienci", {
                method: "POST",
                body: JSON.stringify(nowyKlient)
            });
            setNowyKlient({ imie: "", nazwisko: "", email: "", numerTelefonu: "" });
            fetchKlienci();
        } catch (error) {
            console.error("Błąd dodawania klienta:", error);
            alert("Nie udało się dodać klienta.");
        }
    };

    const usunKlienta = async (id) => {
        if (!window.confirm("Czy na pewno chcesz usunąć tego klienta?")) return;

        try {
            await fetchWithAuth(`/api/klienci/${id}`, {
                method: "DELETE"
            });
            fetchKlienci();
        } catch (error) {
            console.error("Błąd usuwania klienta:", error);
            alert("Nie udało się usunąć klienta.");
        }
    };

    return (
        <div className="container mt-5 pt-5 text-center">
            <h2>Lista klientów</h2>

            <form className="row g-3 mb-4" onSubmit={dodajKlienta}>
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Imię"
                        value={nowyKlient.imie}
                        onChange={(e) =>
                            setNowyKlient({ ...nowyKlient, imie: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Nazwisko"
                        value={nowyKlient.nazwisko}
                        onChange={(e) =>
                            setNowyKlient({ ...nowyKlient, nazwisko: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="col-md-3">
                    <input
                        type="email"
                        className="form-control"
                        placeholder="Email"
                        value={nowyKlient.email}
                        onChange={(e) =>
                            setNowyKlient({ ...nowyKlient, email: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="col-md-2">
                    <input
                        type="tel"
                        className="form-control"
                        placeholder="Telefon"
                        value={nowyKlient.numerTelefonu}
                        onChange={(e) =>
                            setNowyKlient({
                                ...nowyKlient,
                                numerTelefonu: e.target.value
                            })
                        }
                        pattern="^(\+48)?\s?\d{9}$"
                        required
                    />
                </div>
                <div className="col-md-1">
                    <button type="submit" className="btn btn-success w-100">
                        Dodaj
                    </button>
                </div>
            </form>

            <table className="table table-striped align-middle">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Imię</th>
                        <th>Nazwisko</th>
                        <th>Email</th>
                        <th>Telefon</th>
                        <th>Akcje</th>
                    </tr>
                </thead>
                <tbody>
                    {klienci.length > 0 ? (
                        klienci.map((k) => (
                            <tr key={k.idKlienta}>
                                <td>{k.idKlienta}</td>
                                <td>{k.imie}</td>
                                <td>{k.nazwisko}</td>
                                <td>{k.email}</td>
                                <td>{k.numerTelefonu || "-"}</td>
                                <td>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => usunKlienta(k.idKlienta)}
                                    >
                                        Usuń
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="text-center">
                                Brak klientów w bazie
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            <button className="btn btn-secondary mb-4" onClick={onBack}>
                Powrót
            </button>

            <br />
            <p className="text-muted">Status: {status}</p>
        </div>
    );
}
