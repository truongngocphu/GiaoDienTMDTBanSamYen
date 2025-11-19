import React, { useEffect, useState } from "react";
import { Row, Col, Skeleton } from "antd";
import styles from "./DanhMucNoiBat.module.css";
import { getAllLoaiNoiBat } from "../../services/apiLoaiNoiBat";
import { convertToSlug } from "../../utils/scrollUtils";

const DanhMucNoiBat = () => {
  const [dataMucNoiBat, setDataMucNoiBat] = useState([]);
  const [loading, setLoading] = useState(false);

  const findMucNoiBat = async () => {
    try {
      setLoading(true);
      const res = await getAllLoaiNoiBat();
      if (res.success && res.data) {
        setDataMucNoiBat(res.data);
      }
    } catch (error) {
      console.log("lỗi: ", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    findMucNoiBat();
  }, []);

  // --- COMPONENT SKELETON (ĐỂ TẢI CHỖ) ---
  const renderSkeletons = () => {
    // Tạo 1 mảng 9 phần tử giả
    return Array.from({ length: 8 }).map((_, index) => (
      <div className={styles.itemCardSkeleton} key={index}>
        <Skeleton.Node active className={styles.skeletonIcon}>
          <div />
        </Skeleton.Node>
        <Skeleton.Input active block size="small" />
        <br />
      </div>
    ));
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <h2 className={styles.title}>Danh mục nổi bật</h2>

        <div className={styles.gridContainer}>
          {loading
            ? renderSkeletons()
            : // --- HIỂN THỊ DỮ LIỆU THẬT ---
              dataMucNoiBat.map((category) => (
                <a
                  href={`/cua-hang/${convertToSlug(category.name)}-${
                    category._id
                  }`}
                  className={styles.itemCard}
                  key={category._id}
                >
                  <div className={styles.iconWrapper}>
                    <img src={category.image} alt={category.name} />
                  </div>
                  <span className={styles.itemText}>{category.name}</span>
                </a>
              ))}
        </div>
      </div>
    </div>
  );
};

export default DanhMucNoiBat;
