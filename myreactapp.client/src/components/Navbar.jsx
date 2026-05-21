import { useNavigate } from 'react-router-dom';
import { isAuthenticated, logout } from '../utils/auth';

export default function Navbar() {
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    return (
        <nav className="navbar navbar-dark bg-primary fixed-top">
            <div className="container-fluid">
                <span className="navbar-brand mb-0 h1">
                    S&M GROUP - Wypożyczalnia Maszyn Rolniczych
                </span>
                {isAuthenticated() && (
                    <button 
                        className="btn btn-outline-light" 
                        onClick={handleLogout}
                    >
                        Wyloguj
                    </button>
                )}
            </div>
        </nav>
    );
}