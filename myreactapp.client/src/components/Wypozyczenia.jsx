import { useState, useEffect } from "react";
import { fetchWithAuth } from '../utils/api';
export default function Wypozyczenia({ status, onBack }) {
    const [wypozyczenia, setWypozyczenia] = useState([]);
    const [klienci, setKlienci] = useState([]);
    const [maszyny, setMaszyny] = useState([]);
    const [noweWypozyczenie, setNoweWypozyczenie] = useState({
        idMaszyny: "",
        idKlienta: "",
        dataWypozyczenia: "",
        dataZwrotu: "",
        cenaCalkowita: ""
    });

    // Pobierz dane z backendu
    const fetchDane = async () => {
        try {
            const [wyp, kl, mz] = await Promise.all([
                fetchWithAuth("/api/wypozyczenia"),
                fetchWithAuth("/api/klienci"),
                fetchWithAuth("/api/maszyny")
            ]);

            setWypozyczenia(wyp || []);
            setKlienci(kl || []);
            setMaszyny(mz || []);
        } catch (error) {
            console.error("Błąd pobierania danych:", error);
        }
    };

    useEffect(() => {
        fetchDane();
    }, []);

    // Dodaj wypożyczenie
    const dodajWypozyczenie = async (e) => {
        e.preventDefault();
        try {
            await fetchWithAuth("/api/wypozyczenia", {
                method: "POST",
                body: JSON.stringify(noweWypozyczenie)
            });

            setNoweWypozyczenie({
                idMaszyny: "",
                idKlienta: "",
                dataWypozyczenia: "",
                dataZwrotu: "",
                cenaCalkowita: ""
            });
            fetchDane();
        } catch (error) {
            console.error("Błąd dodawania wypożyczenia:", error);
            alert("Nie udało się dodać wypożyczenia: " + error.message);
        }
    };

    // Usuń wypożyczenie
    const usunWypozyczenie = async (id) => {
        if (!window.confirm("Czy na pewno chcesz usunąć to wypożyczenie?")) return;

        try {
            await fetchWithAuth(`/api/wypozyczenia/${id}`, {
                method: "DELETE"
            });
            fetchDane();
        } catch (error) {
            console.error("Błąd usuwania wypożyczenia:", error);
            alert("Nie udało się usunąć wypożyczenia: " + error.message);
        }
    };

    return (
        <div className="container mt-5 pt-5 text-center">
            <h2>Lista wypożyczeń</h2>

            {/* Formularz dodawania nowego wypożyczenia */}
            <form className="row g-3 mb-4" onSubmit={dodajWypozyczenie}>
                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={noweWypozyczenie.idKlienta}
                        onChange={(e) =>
                            setNoweWypozyczenie({
                                ...noweWypozyczenie,
                                idKlienta: e.target.value
                            })
                        }
                        required
                    >
                        <option value="">Wybierz klienta...</option>
                        {klienci.map((k) => (
                            <option key={k.idKlienta} value={k.idKlienta}>
                                {k.imie} {k.nazwisko}
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={noweWypozyczenie.idMaszyny}
                        onChange={(e) =>
                            setNoweWypozyczenie({
                                ...noweWypozyczenie,
                                idMaszyny: e.target.value
                            })
                        }
                        required
                    >
                        <option value="">Wybierz maszynę...</option>
                        {maszyny.map((m) => (
                            <option key={m.idMaszyny} value={m.idMaszyny}>
                                {m.producent} {m.model} ({m.typ})
                            </option>
                        ))}
                    </select>
                </div>

                <div className="col-md-2">
                    <input
                        type="date"
                        className="form-control"
                        value={noweWypozyczenie.dataWypozyczenia}
                        onChange={(e) =>
                            setNoweWypozyczenie({
                                ...noweWypozyczenie,
                                dataWypozyczenia: e.target.value
                            })
                        }
                        required
                    />
                </div>

                <div className="col-md-2">
                    <input
                        type="date"
                        className="form-control"
                        value={noweWypozyczenie.dataZwrotu}
                        onChange={(e) =>
                            setNoweWypozyczenie({
                                ...noweWypozyczenie,
                                dataZwrotu: e.target.value
                            })
                        }
                        required
                    />
                </div>

                <div className="col-md-1">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Cena"
                        value={noweWypozyczenie.cenaCalkowita}
                        onChange={(e) =>
                            setNoweWypozyczenie({
                                ...noweWypozyczenie,
                                cenaCalkowita: e.target.value
                            })
                        }
                        step="0.01"
                        min="100"
                        required
                    />
                </div>

                <div className="col-md-1">
                    <button type="submit" className="btn btn-success w-100">
                        Dodaj
                    </button>
                </div>
            </form>

            {/* Tabela wypożyczeń */}
            <table className="table table-striped align-middle">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Klient</th>
                        <th>Maszyna</th>
                        <th>Data wypożyczenia</th>
                        <th>Data zwrotu</th>
                        <th>Cena</th>
                        <th>Akcje</th>
                    </tr>
                </thead>
                <tbody>
                    {wypozyczenia.length > 0 ? (
                        wypozyczenia.map((w) => (
                            <tr key={w.idWypozyczenia}>
                                <td>{w.idWypozyczenia}</td>
                                <td>
                                    {w.klient
                                        ? `${w.klient.imie} ${w.klient.nazwisko}`
                                        : "—"}
                                </td>
                                <td>
                                    {w.maszyna
                                        ? `${w.maszyna.producent} ${w.maszyna.model}`
                                        : "—"}
                                </td>
                                <td>{new Date(w.dataWypozyczenia).toLocaleDateString()}</td>
                                <td>
                                    {w.dataZwrotu
                                        ? new Date(w.dataZwrotu).toLocaleDateString()
                                        : "—"}
                                </td>
                                <td>{w.cenaCalkowita ? `${w.cenaCalkowita} zł` : "—"}</td>
                                <td>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => usunWypozyczenie(w.idWypozyczenia)}
                                    >
                                        Usuń
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="7" className="text-center">
                                Brak wypożyczeń w bazie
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
