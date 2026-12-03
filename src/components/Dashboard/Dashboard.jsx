import { useContext, useState } from "react";
import { useFetchDashboardProducts } from "../../hook/dashboardProducts";
import styles from "./dashboard.module.css";
import { FiHeart, FiStar, FiShoppingCart, FiSearch } from "react-icons/fi";
import { DashboardContext } from "../context/DashboardContext";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useCartStore } from "../../store/cartStore";
import Loader from "../Loader/Loader";
import ProductSkeleton from "../ProductSkeleton/ProductSkeleton";

export const Dashboard = () => {
  useFetchDashboardProducts();
  const navigate = useNavigate();
  const [added, setAdded] = useState([]);

  const {
    dashboardProducts = [],
    loading,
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
  } = useContext(DashboardContext);

  const myCart = useCartStore((state) => state.cart);
  const addToCart = useCartStore((state) => state.addToCart);

  if (loading) {
    return (
      <main className={styles.dashboardPage}>
        <section className={styles.productsSection}>
          <div className={styles.productsGrid}>
            {Array.from({ length: 8 }).map((_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        </section>
      </main>
    );
  }

  const handleSelectedProduct = (item) => {
    navigate("/product-details", {
      state: { product: item },
    });
  };

  const handleWishlist = (product) => {
    const exitstproduct = wishlist.some((item) => item._id === product._id);

    if (exitstproduct) {
      setWishlist((prev) => prev.filter((item) => item._id !== product._id));
      toast.success("Removed from the wishlist!");
    } else {
      setWishlist((prev) => [...prev, product]);
      toast.success("Added to wishlist!");
    }
  };

  const filterProducts = dashboardProducts.filter((item) => {
    const filterByCategory = item.category
      .toLocaleLowerCase()
      .includes(inputData.toLocaleLowerCase());

    const filterByName = item.name
      .toLocaleLowerCase()
      .includes(inputData.toLocaleLowerCase());

    const filterByDropdown = category === "All" || item.category === category;

    return (filterByCategory || filterByName) && filterByDropdown;
  });

  const filterByOrder = [...filterProducts].sort((a, b) => {
    if (order === "lowToHigh") {
      return a.price - b.price;
    }
    if (order === "highToLow") {
      return b.price - a.price;
    }
    return 0;
  });

  const productsPerPage = 8;

  const lastIndex = currentPage * productsPerPage;
  const firstIndex = lastIndex - productsPerPage;

  const currentProductsPerPage = filterByOrder.slice(firstIndex, lastIndex);

  const totalPages = Math.ceil(filterByOrder.length / productsPerPage);

  return (
    <main className={styles.dashboardPage}>
      <section className={styles.dashboardHeader}>
        <div>
          <p className={styles.eyebrow}>YOUR PERSONAL COLLECTION</p>
          <h1>Welcome back to Dashboard</h1>
          <p className={styles.headerDescription}>
            Discover timeless styles and find your next favorite.
          </p>
        </div>
      </section>

      <section className={styles.productsSection}>
        <div className={styles.sectionHeading}>
          <div className={styles.sectionTitle}>
            <p className={styles.eyebrow}>CURATED FOR YOU</p>
            <h2>Explore Products</h2>
          </div>

          <div className={styles.filterToolbar}>
            <div className={styles.searchCont}>
              <input
                type="text"
                placeholder="Search Products..."
                value={inputData}
                onChange={(e) => {
                  (setInputData(e.target.value), setCurrentPage(1));
                }}
              />
              <FiSearch className={styles.search} />
            </div>

            <div className={styles.filterGroup}>
              <select
                value={category}
                className={styles.filterDropdown}
                onChange={(e) => {
                  (setCategory(e.target.value), setCurrentPage(1));
                }}
              >
                <option value="All">All</option>
                {[
                  ...new Set(
                    dashboardProducts.map((product) => product.category),
                  ),
                ].map((cate) => (
                  <option value={cate} key={cate}>
                    {cate}
                  </option>
                ))}
              </select>

              <select
                className={styles.filterDropdown}
                onChange={(e) => {
                  (setOrder(e.target.value), setCurrentPage(1));
                }}
              >
                <option value="default">Sort by Price</option>
                <option value="highToLow">Higher to Lower</option>
                <option value="lowToHigh">Lower to Higher</option>
              </select>
            </div>
          </div>
        </div>

        {currentProductsPerPage.length === 0 ? (
          <div className={styles.emptyState}>
            <h3>No products available</h3>
            <p>Products will appear here when they are available.</p>
          </div>
        ) : (
          <div>
            <div className={styles.productsGrid}>
              {currentProductsPerPage.map((product) => (
                <article className={styles.homeProductCard} key={product._id}>
                  <div className={styles.productImageWrapper}>
                    <img
                      src={product.image_link}
                      alt={product.name}
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src =
                          "https://cdn.tirabeauty.com/v2/billowing-snowflake-434234/tira-p/wrkr/products/pictures/item/free/resize-w:1080/940751/oWivwugKRK-940751_1.jpg";
                      }}
                    />

                    {product.badge && (
                      <span className={styles.productBadge}>
                        {product.badge}
                      </span>
                    )}

                    <button
                      type="button"
                      className={`${styles.productWishlist} ${
                        wishlist.some((item) => item._id === product._id)
                          ? styles.active
                          : ""
                      }`}
                      onClick={() => handleWishlist(product)}
                    >
                      <FiHeart />
                    </button>
                  </div>

                  <div className={styles.homeProductInfo}>
                    <p className={styles.homeProductCategory}>
                      {product.category}
                    </p>

                    <h3 onClick={() => handleSelectedProduct(product)}>
                      {product.name}
                    </h3>
                    <p className={styles.brand}>{product.brand}</p>

                    <div className={styles.productRating}>
                      <span>
                        <FiStar />
                      </span>{" "}
                      {product.rating ?? "3.2"}
                    </div>

                    <div className={styles.homeProductPrice}>
                      <strong>₹{product.price}</strong>

                      <del>₹{product.oldPrice}</del>

                      <span className={styles.discountLabel}>
                        {Math.round(
                          ((product.oldPrice - product.price) /
                            product.oldPrice) *
                            100,
                        )}
                        % OFF
                      </span>
                    </div>

                    <button
                      type="button"
                      className={styles.addToCartBtn}
                      onClick={() => addToCart(product)}
                      disabled={added.includes(product._id)}
                    >
                      {myCart.some((item) => item._id === product._id) ? (
                        "Added"
                      ) : (
                        <>
                          <FiShoppingCart /> Add To Cart
                        </>
                      )}
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className={styles.pagination}>
              <button
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span>
                {currentPage} of {totalPages}
              </span>

              <button
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((prev) => prev + 1)}
              >
                Next
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
