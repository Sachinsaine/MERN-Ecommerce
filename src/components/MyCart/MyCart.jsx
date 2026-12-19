import { useMemo, useState } from "react";
import styles from "./mycart.module.css";
import { FiTrash2 } from "react-icons/fi";
import { MdOutlineArrowRightAlt } from "react-icons/md";
import { Link } from "react-router-dom";
import { MyCartDialog } from "./MyCartDialog";
import { useCartStore } from "../../store/cartStore";
import toast from "react-hot-toast";

export const MyCart = () => {
  const [open, setOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const cartProducts = useCartStore((state) => state.cart);
  const increaseQuantity = useCartStore((state) => state.incrementQuantity);
  const decreaseQuantity = useCartStore((state) => state.decrementQuantity);
  const removeProduct = useCartStore((state) => state.removeFromCart);
  const clearCart = useCartStore((state) => state.clearCart);

  const loadRazorpayScript = () => {
    return new Promise((resolve) => {
      const script = document.createElement("script");

      script.src = "https://checkout.razorpay.com/v1/checkout.js";

      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);

      document.body.appendChild(script);
    });
  };

  const totalAddedProducts = cartProducts.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  let subTotal = useMemo(() => {
    return cartProducts.reduce(
      (sum, product) => sum + Number(product.price) * product.quantity,
      0,
    );
  }, [cartProducts]);

  const discount = cartProducts.length > 0 ? 300 : 0;
  const deliveryCharge = cartProducts.length > 0 ? 49 : 0;

  const totalAmount = subTotal - discount + deliveryCharge;

  const handleClickRemove = (item) => {
    setSelectedProduct(item);
    setOpen(true);
  };

  const handleConfirmRemove = () => {
    removeProduct(selectedProduct);
    setOpen(false);
    setSelectedProduct(null);
  };

  const handlePayment = async () => {
    try {
      // 1. Load Razorpay Checkout
      const isLoaded = await loadRazorpayScript();

      if (!isLoaded) {
        toast.error("Razorpay SDK failed to load");
        return;
      }

      // 2. Create order in backend
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/create-order`,
        {
          method: "POST",
          credentials: "include",
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message);
      }

      const razorpayOrder = data.razorpayOrder;

      // 3. Configure Razorpay Checkout
      const options = {
        key: import.meta.env.VITE_RAZORPAY_KEY_ID,
        amount: razorpayOrder.amount,
        currency: razorpayOrder.currency,
        name: "STYLEORA Shopping App",
        description: "Test Payment",
        order_id: razorpayOrder.id,

        // 4. Verify payment after successful checkout
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch(
              `${import.meta.env.VITE_API_URL}/api/auth/verify-payment`,
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                credentials: "include",
                body: JSON.stringify(paymentResponse),
              },
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              throw new Error(verifyData.message);
            }

            toast.success("Payment successful!");
            clearCart();
            console.log("Verified Order:", verifyData.order);
          } catch (error) {
            console.error("Verification Error:", error);
            toast.error(error.message || "Payment verification failed");
          }
        },
      };

      // 5. Open Razorpay Checkout
      const razorpayInstance = new window.Razorpay(options);

      razorpayInstance.open();
    } catch (error) {
      console.error("Payment Error:", error);
      alert(error.message || "Something went wrong");
    }
  };

  return (
    <main className={styles.myCartPage}>
      <div className={styles.cartLayout}>
        <section className={styles.cartSection}>
          {cartProducts.length === 0 ? (
            <div className={styles.emptyState}>
              <h3>Your cart is empty</h3>
              <p>Add products from the dashboard to see them here.</p>
              <Link to="/home" type="button" className={styles.addToCartBtn}>
                SHOP NOW
              </Link>
            </div>
          ) : (
            <div className={styles.productsGrid}>
              {cartProducts.map((product) => (
                <article className={styles.homeProductCard} key={product._id}>
                  <div className={styles.productImageWrapper}>
                    <img src={product.image_link} alt={product.name} />
                  </div>

                  <div className={styles.homeProductInfo}>
                    <p className={styles.homeProductCategory}>
                      {product.category || product.product_type}
                    </p>

                    <h3>{product.name}</h3>

                    <p className={styles.brand}>{product.brand}</p>

                    <div className={styles.homeProductPrice}>
                      <strong>
                        ₹{" "}
                        {(Number(product.price) * product.quantity).toFixed(2)}
                      </strong>
                    </div>

                    <div className={styles.quantityWrapper}>
                      <span className={styles.quantityLabel}>Quantity</span>

                      <div className={styles.quantityControl}>
                        <button
                          type="button"
                          aria-label="Decrease quantity"
                          onClick={() => decreaseQuantity(product._id)}
                        >
                          −
                        </button>

                        <span className={styles.quantityValue}>
                          <span className={styles.quantityValue}>
                            {product.quantity}
                          </span>
                        </span>

                        <button
                          type="button"
                          aria-label="Increase quantity"
                          onClick={() => increaseQuantity(product._id)}
                        >
                          +
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={styles.cartProductActions}>
                    <button type="button" className={styles.addToCartBtn}>
                      BUY NOW
                    </button>

                    <button
                      type="button"
                      className={styles.removeButton}
                      // onClick={() => handleRemove(product)}
                      onClick={() => handleClickRemove(product)}
                    >
                      <FiTrash2 size={16} /> <span>REMOVE</span>
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <aside className={styles.orderSummary}>
          <h2>Order Summary</h2>

          <div className={styles.summaryRow}>
            <span>Total Products</span>
            <span>{`${totalAddedProducts} items`}</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Subtotal</span>
            <span>{`₹${subTotal}.00`}</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Discount</span>
            <span className={styles.discount}>−₹300</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Delivery Charge</span>
            <span>₹49</span>
          </div>

          <div className={styles.summaryRow}>
            <span>Tax</span>
            <span>₹0</span>
          </div>

          <div className={styles.summaryDivider} />

          <div className={`${styles.summaryRow} ${styles.totalRow}`}>
            <span>Total Amount</span>
            <strong>{`₹${totalAmount}.00`}</strong>
          </div>

          <button
            type="button"
            className={styles.checkoutButton}
            onClick={handlePayment}
          >
            <span>Proceed to Checkout</span>{" "}
            <MdOutlineArrowRightAlt size={26} />
          </button>

          <p className={styles.deliveryNote}>
            Free delivery on orders above ₹999
          </p>
        </aside>
      </div>
      <MyCartDialog
        open={open}
        onClose={() => setOpen(false)}
        onConfirm={handleConfirmRemove}
      />
    </main>
  );
};

export default MyCart;
