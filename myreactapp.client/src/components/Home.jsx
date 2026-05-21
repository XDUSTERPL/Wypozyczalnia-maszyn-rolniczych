export default function Home({ status, onGoToKlienci, onGoToMaszyny, onGoToWypozyczenia,onGoToLogs }) {
    return (
        <div className="container mt-5 pt-5 text-center">
            <h1 className="mb-4">Panel zarządzania</h1>

            <div className="d-flex justify-content-center gap-3">
                <button className="btn btn-primary btn-lg" onClick={onGoToKlienci}>
                    Zarządzaj klientami
                </button>

                <button className="btn btn-primary btn-lg" onClick={onGoToMaszyny}>
                    Zarządzaj maszynami
                </button>

                <button className="btn btn-primary btn-lg" onClick={onGoToWypozyczenia}>
                    Zarządzaj wypożyczeniami
                </button>
                <button className="btn btn-info" onClick={onGoToLogs}>
                    Logi systemu
                </button>
            </div>

            <br /><br />
            <p className="text-muted">Status: {status}</p>
        </div>
    );
}
