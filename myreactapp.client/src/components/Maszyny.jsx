import { useState, useEffect } from "react";
import { fetchWithAuth } from '../utils/api';

export default function Maszyny({ status, onBack }) {
    const [maszyny, setMaszyny] = useState([]);
    const [nowaMaszyna, setNowaMaszyna] = useState({
        producent: "",
        model: "",
        rokProdukcji: "",
        typ: ""
    });

    // Pobranie wszystkich maszyn z backendu
    const fetchMaszyny = async () => {
        try {
            const data = await fetchWithAuth("/api/maszyny");
            setMaszyny(data || []);
        } catch (error) {
            console.error("Błąd pobierania maszyn:", error);
        }
    };

    // Ładowanie danych przy starcie komponentu
    useEffect(() => {
        fetchMaszyny();
    }, []);

    // Dodawanie nowej maszyny
    const dodajMaszyne = async (e) => {
        e.preventDefault();
        try {
            await fetchWithAuth("/api/maszyny", {
                method: "POST",
                body: JSON.stringify(nowaMaszyna)
            });
            setNowaMaszyna({
                producent: "",
                model: "",
                rokProdukcji: "",
                typ: ""
            });
            fetchMaszyny();
        } catch (error) {
            console.error("Błąd dodawania maszyny:", error);
            alert("Nie udało się dodać maszyny: " + error.message);
        }
    };

    // Usuwanie maszyny
    const usunMaszyne = async (id) => {
        if (!window.confirm("Czy na pewno chcesz usunąć tę maszynę?")) return;

        try {
            await fetchWithAuth(`/api/maszyny/${id}`, {
                method: "DELETE"
            });
            fetchMaszyny();
        } catch (error) {
            console.error("Błąd usuwania maszyny:", error);
            alert("Nie udało się usunąć maszyny: " + error.message);
        }
    };

    return (
        <div className="container mt-5 pt-5 text-center">
            <h2>Lista maszyn</h2>

            {/* Formularz dodawania nowej maszyny */}
            <form className="row g-3 mb-4" onSubmit={dodajMaszyne}>
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Producent"
                        value={nowaMaszyna.producent}
                        onChange={(e) =>
                            setNowaMaszyna({ ...nowaMaszyna, producent: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="col-md-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Model"
                        value={nowaMaszyna.model}
                        onChange={(e) =>
                            setNowaMaszyna({ ...nowaMaszyna, model: e.target.value })
                        }
                        required
                    />
                </div>
                <div className="col-md-2">
                    <input
                        type="number"
                        className="form-control"
                        placeholder="Rok produkcji"
                        value={nowaMaszyna.rokProdukcji}
                        onChange={(e) =>
                            setNowaMaszyna({
                                ...nowaMaszyna,
                                rokProdukcji: e.target.value
                            })
                        }
                        min="1950"
                        max={new Date().getFullYear()}
                        required
                    />
                </div>
                <div className="col-md-3">
                    <select
                        className="form-select"
                        value={nowaMaszyna.typ}
                        onChange={(e) =>
                            setNowaMaszyna({ ...nowaMaszyna, typ: e.target.value })
                        }
                        required
                    >
                        <option value="">Wybierz typ maszyny...</option>
                        <option value="Ciągnik">Ciągnik</option>
                        <option value="Kombajn">Kombajn</option>
                        <option value="Siewnik">Siewnik</option>
                        <option value="Pług">Pług</option>
                        <option value="Opryskiwacz">Opryskiwacz</option>
                        <option value="Rozrzutnik obornika">Rozrzutnik obornika</option>
                        <option value="Prasa rolująca">Prasa rolująca</option>
                        <option value="Zgrabiarka">Zgrabiarka</option>
                        <option value="Kosiarka">Kosiarka</option>
                        <option value="Brona">Brona</option>
                        <option value="Inny">Inny</option>
                    </select>
                </div>
                <div className="col-md-1">
                    <button type="submit" className="btn btn-success w-100">
                        Dodaj
                    </button>
                </div>
            </form>

            {/* Tabela maszyn */}
            <table className="table table-striped align-middle">
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Producent</th>
                        <th>Model</th>
                        <th>Rok produkcji</th>
                        <th>Typ</th>
                        <th>Akcje</th>
                    </tr>
                </thead>
                <tbody>
                    {maszyny.length > 0 ? (
                        maszyny.map((m) => (
                            <tr key={m.idMaszyny}>
                                <td>{m.idMaszyny}</td>
                                <td>{m.producent}</td>
                                <td>{m.model}</td>
                                <td>{m.rokProdukcji}</td>
                                <td>{m.typ}</td>
                                <td>
                                    <button
                                        className="btn btn-danger btn-sm"
                                        onClick={() => usunMaszyne(m.idMaszyny)}
                                    >
                                        Usuń
                                    </button>
                                </td>
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td colSpan="6" className="text-center">
                                Brak maszyn w bazie
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            {/* Powrót */}
            <button className="btn btn-secondary mb-4" onClick={onBack}>
                Powrót
            </button>

            <br />
            <p className="text-muted">Status: {status}</p>
        </div>
    );
}
