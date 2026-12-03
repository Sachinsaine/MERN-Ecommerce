import styles from "./productskeleton.module.css";

const ProductSkeleton = () => {
  return (
    <article className={styles.skeletonCard}>
      <div className={styles.skeletonImage}></div>

      <div className={styles.skeletonContent}>
        <div className={styles.skeletonCategory}></div>
        <div className={styles.skeletonTitle}></div>
        <div className={styles.skeletonBrand}></div>
        <div className={styles.skeletonRating}></div>
        <div className={styles.skeletonPrice}></div>
        <div className={styles.skeletonButton}></div>
      </div>
    </article>
  );
};

export default ProductSkeleton;
