import { useNavigate } from "react-router-dom";
import { navbarStyles } from "../assets/dummyStyles.js";
import img1 from "../assets/logo.png";
import { useRef, useState, useEffect } from "react";
import { ChevronDown, LogOut, User } from "lucide-react";
import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api";

const Navbar = ({ user: propUser, onLogout }) => {
  const navigate = useNavigate();
  const menuRef = useRef(null); // Added initial value
  const [menuOpen, setMenuOpen] = useState(false);
  // FIX 1: Added user state
  const [user, setUser] = useState(propUser || { name: "", email: "" });

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) return;
        const response = await axios.get(`${BASE_URL}/user/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const userData = response.data.user || response.data;
        setUser(userData);
      } catch (err) {
        console.error("Failed to load profile", err);
      }
    };
    if (!propUser) {
      fetchUserData();
    }
  }, [propUser]);

  const toggleMenu = () => setMenuOpen((prev) => !prev); // Corrected spelling

  const handleLogout = () => {
    setMenuOpen(false);
    localStorage.removeItem("token");
    onLogout?.();
    navigate("/login");
  };

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <header className={navbarStyles.header}>
      <div className={navbarStyles.container}>
        <div onClick={() => navigate("/")} className={navbarStyles.logoContainer}>
          <div className={navbarStyles.logoImage}>
            <img src={img1} alt="Logo" />
          </div>
          <span className={navbarStyles.logoText}>Expense Tracker</span>
        </div>

        {user && (
          // FIX 2: Added ref={menuRef} here to make "click outside" work
          <div className="relative" ref={menuRef}>
            <button onClick={toggleMenu} className={navbarStyles.userButton}>
              <div className={navbarStyles.userAvatar}>
                {user?.name?.[0]?.toUpperCase() || "U"}
              </div>
              <div className={navbarStyles.userTextContainer}>
                <p className={navbarStyles.userName}>{user.name || "User"}</p>
              </div>
              <ChevronDown className={navbarStyles.chevronIcon(menuOpen)} />
            </button>

            {menuOpen && (
              <div className={navbarStyles.dropdownMenu}>
                <div className="p-4 border-b">
                  <p className="font-bold">{user.name || "User"}</p>
                  <p className="text-sm text-gray-500">{user.email || "user@example.com"}</p>
                </div>
                <button onClick={() => { setMenuOpen(false); navigate("/profile"); }} className={navbarStyles.menuItem}>
                  <User className="w-4 h-4" /> My Profile
                </button>
                <button onClick={handleLogout} className={navbarStyles.logoutButton}>
                  <LogOut className="w-4 h-4" /> Log Out
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Navbar;