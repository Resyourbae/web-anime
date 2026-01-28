import React from "react";
import { Link, useLocation } from "react-router-dom";

const Breadcrumbs = () => {
  const location = useLocation();
  const pathnames = location.pathname.split("/").filter((x) => x);

  if (pathnames.length === 0) return null;

  return (
    <nav className="flex items-center space-x-2 text-[10px] font-black tracking-[0.2em] uppercase text-white/40 mb-8">
      <Link to="/" className="hover:text-blue-500 transition-colors">
        HOME
      </Link>
      {pathnames.map((value, index) => {
        const last = index === pathnames.length - 1;
        const to = `/${pathnames.slice(0, index + 1).join("/")}`;

        return (
          <React.Fragment key={to}>
            <span className="text-white/20">/</span>
            {last ? (
              <span className="text-blue-500">{value.replace(/-/g, " ")}</span>
            ) : (
              <Link to={to} className="hover:text-blue-500 transition-colors">
                {value.replace(/-/g, " ")}
              </Link>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

export default Breadcrumbs;
