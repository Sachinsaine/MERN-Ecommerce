import { useState } from "react";
import { DashboardContext } from "./DashboardContext";

export const DashboardProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [dashboardProducts, setDashboardProducts] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [inputData, setInputData] = useState("");
  const [category, setCategory] = useState("All");
  const [order, setOrder] = useState("default");
  const [currentPage, setCurrentPage] = useState(1);

  return (
    <DashboardContext.Provider
      value={{
        dashboardProducts,
        setDashboardProducts,
        loading,
        setLoading,
        wishlist,
        setWishlist,
        inputData,
        setInputData,
        category,
        setCategory,
        order,
        setOrder,
        currentPage,
        setCurrentPage,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};
