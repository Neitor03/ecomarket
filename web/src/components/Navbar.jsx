import { NavLink } from "react-router-dom";

function Navbar({ cartCount }) {
  return (
    <nav className="navbar">
      <div className="navbar-inner container">
        <NavLink to="/" className="navbar-brand">
          EcoMarket
        </NavLink>
        <div className="navbar-links">
          <NavLink to="/" end>
            Catálogo
          </NavLink>
          <NavLink to="/productos/nuevo">Nuevo producto</NavLink>
          <NavLink to="/carrito">Carrito ({cartCount})</NavLink>
          <NavLink to="/ordenes">Órdenes</NavLink>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
