import React from "react";
import ProductCard from "../ProductCard/ProductCard";
import styles from "./SPNoiBat.module.css";

const SPNoiBat = ({ products = [], title, loadingSPMoiNhat }) => {
  const renderSkeletons = () => {
    return Array.from({ length: 10 }).map((_, i) => (
      <div className={styles.skeletonCard} key={i}>
        <div className={styles.skeletonImg}></div>
        <div className={styles.skeletonText}></div>
        <div className={styles.skeletonTextSmall}></div>
      </div>
    ));
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <h2 className={styles.title}>{title}</h2>

        <div className={styles.gridContainer}>
          {loadingSPMoiNhat
            ? renderSkeletons()
            : products.slice(0, 10).map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
        </div>

        {!loadingSPMoiNhat && products.length > 8 && (
          <div className={styles.seeMoreWrapper}>
            <a href="/cua-hang" className={styles.seeMoreButton}>
              Xem thêm {title}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default SPNoiBat;
