import { useContext, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { FiHeart, FiShoppingCart, FiMenu, FiX } from "react-icons/fi";

import styles from "./navbar.module.css";
import logo from "../../assets/logo.png";
import { useCartStore } from "../../store/cartStore";
import toast from "react-hot-toast";
import { DashboardContext } from "../context/DashboardContext";
import { AuthContext } from "../context/AuthContext";

export const Navbar = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  const totalProducts = useCartStore((state) => state.cart.length);

  const navigate = useNavigate();

  const clearCart = useCartStore((state) => state.clearCart);
  const { setWishlist } = useContext(DashboardContext);
  const { user, setUser, authLoading } = useContext(AuthContext);

  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/logout`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Logout failed");
      }

      setUser(null);
      clearCart();
      setWishlist([]);

      toast.success("Logout successful!");
      navigate("/");
    } catch (error) {
      toast.error(error.message || "Logout failed");
    }
  };

  const navLinks = [
    {
      name: "Home",
      to: "/home",
    },
    {
      name: "Services",
      to: "/services",
    },
    {
      name: "Blog",
      to: "/blog",
    },
    {
      name: "About",
      to: "/about",
    },
    {
      name: "Contact",
      to: "/contact",
    },
  ];

  return (
    <header className={styles.header}>
      <nav className={styles.navbar}>
        <Link to="/" className={styles.logo} onClick={closeMenu}>
          <img src={logo} alt="Logo" />
        </Link>

        <button
          className={styles.menuToggle}
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? <FiX /> : <FiMenu />}
        </button>

        {/* Single dropdown container */}
        <div
          className={`${styles.mobileMenu} ${
            menuOpen ? styles.mobileMenuOpen : ""
          }`}
        >
          <div className={styles.navLinks}>
            {navLinks.map((nav) => (
              <NavLink
                key={nav.to}
                to={nav.to}
                onClick={closeMenu}
                className={({ isActive }) => (isActive ? styles.active : "")}
              >
                {nav.name}
              </NavLink>
            ))}
          </div>

          <div className={styles.navActions}>
            <div className={styles.shoppingActions}>
              <Link
                to="/wishlist"
                className={styles.iconButton}
                onClick={closeMenu}
                aria-label="Wishlist"
              >
                <FiHeart />
                <span>Wishlist</span>
              </Link>

              <Link
                to="/mycart"
                className={styles.iconButton}
                onClick={closeMenu}
                aria-label="Cart"
              >
                <FiShoppingCart />
                <span>Cart</span>

                <span className={styles.cartBadge}>
                  {totalProducts > 99 ? "99+" : totalProducts}
                </span>
              </Link>
            </div>

            {!authLoading &&
              (user ? (
                <button
                  className={styles.logoutButton}
                  onClick={async () => {
                    await handleLogout();
                    closeMenu();
                  }}
                >
                  Logout
                </button>
              ) : (
                <Link
                  to="/sign-in"
                  className={styles.loginButton}
                  onClick={closeMenu}
                >
                  Sign In
                </Link>
              ))}
          </div>
        </div>
      </nav>
    </header>
  );
};
