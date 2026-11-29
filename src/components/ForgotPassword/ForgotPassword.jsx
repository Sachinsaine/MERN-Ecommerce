import { useState } from "react";
import { Link } from "react-router-dom";
import { FiMail, FiArrowRight, FiCheckCircle } from "react-icons/fi";
import styles from "./forgotPassword.module.css";
import toast from "react-hot-toast";

export const ForgotPassword = () => {
  const [emailSent, setEmailSent] = useState(false);
  const [email, setEmail] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `${import.meta.env.VITE_API_URL}/api/auth/forgot-password`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email }),
        },
      );

      const result = await response.json();

      if (!response.ok) {
        toast.error(result.message || "Something went wrong");
        return;
      }

      toast.success(result.message);
      setEmailSent(true);
      setEmail("");
    } catch (error) {
      console.log("Forgot Password Error:", error.message);
      toast.error("Something went wrong");
    }
  };

  return (
    <main className={styles.forgotPage}>
      <div className={styles.forgotContainer}>
        <div className={styles.forgotBanner}>
          <div className={styles.bannerContent}>
            <span className={styles.brandName}>STYLEORA</span>

            <h1>
              Forgot
              <br />
              <span>Password?</span>
            </h1>

            <p>
              Don't worry! It happens to everyone. Enter your registered email
              address and we'll help you get back into your account.
            </p>

            <div className={styles.bannerBottom}>
              STYLE • ELEGANCE • COMFORT
            </div>
          </div>
        </div>

        <div className={styles.forgotFormSection}>
          <div className={styles.formWrapper}>
            {!emailSent ? (
              <>
                <div className={styles.formHeading}>
                  <span className={styles.eyebrow}>ACCOUNT RECOVERY</span>

                  <h2>Reset Password</h2>

                  <p>
                    Enter your email address to receive password reset
                    instructions.
                  </p>
                </div>

                <form onSubmit={handleSubmit}>
                  <div className={styles.formGroup}>
                    <label htmlFor="email">Email Address</label>

                    <div className={styles.inputWrapper}>
                      <FiMail className={styles.inputIcon} />

                      <input
                        type="email"
                        id="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <button type="submit" className={styles.submitButton}>
                    SEND RESET LINK
                    <FiArrowRight />
                  </button>
                </form>
              </>
            ) : (
              <div className={styles.successSection}>
                <FiCheckCircle className={styles.successIcon} />

                <span className={styles.eyebrow}>EMAIL SENT</span>

                <h2>Check Your Email</h2>

                <p>
                  We've successfully verified your email. In a real application,
                  you would receive a password reset link in your inbox.
                </p>

                <button
                  className={styles.submitButton}
                  onClick={() => setEmailSent(false)}
                >
                  TRY AGAIN
                  <FiArrowRight />
                </button>
              </div>
            )}

            <div className={styles.backToLogin}>
              <Link to="/sign-in">← Back to Sign In</Link>
            </div>

            <div className={styles.formFooter}>Secure Shopping Experience</div>
          </div>
        </div>
      </div>
    </main>
  );
};
