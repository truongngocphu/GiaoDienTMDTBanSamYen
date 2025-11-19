import React, { useEffect, useState } from "react";
import { Button, Space, Spin, Empty, Skeleton, Col, Row, Card } from "antd";
import { motion, AnimatePresence } from "framer-motion";
import styles from "./ObjectSection.module.css";
import ProductCard from "../ProductCard/ProductCard";
import {
  getLoaiConTheoLoai,
  getSanPhamTheoLoaiCon,
} from "../../services/apiSanPham";

const ObjectSection = ({ loai }) => {
  const [loaiConList, setLoaiConList] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLoaiCon, setSelectedLoaiCon] = useState(null);

  // --- Gọi loại con ---
  const fetchLoaiCon = async () => {
    try {
      setLoading(true);
      const res = await getLoaiConTheoLoai(loai._id);
      if (res.success && res.data) {
        // chỉ hiển thị loại con có sản phẩm
        const validLoaiCon = [];
        for (const con of res.data) {
          const spRes = await getSanPhamTheoLoaiCon(con._id);
          if (spRes.success && spRes.data.length > 0) {
            validLoaiCon.push(con);
          }
        }
        setLoaiConList(validLoaiCon);

        if (validLoaiCon.length > 0) {
          const first = validLoaiCon[0];
          setSelectedLoaiCon(first._id);
          fetchSanPhamTheoLoaiCon(first._id);
        }
      }
    } catch (err) {
      console.error("Lỗi load loại con:", err);
    } finally {
      setLoading(false);
    }
  };

  // --- Gọi sản phẩm theo loại con ---
  const fetchSanPhamTheoLoaiCon = async (idLoaiCon) => {
    try {
      setLoading(true);
      const res = await getSanPhamTheoLoaiCon(idLoaiCon);
      if (res.success && res.data) {
        setProducts(res.data);
      } else {
        setProducts([]);
      }
    } catch (err) {
      console.error("Lỗi load sản phẩm:", err);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLoaiCon();
  }, [loai]);

  const renderSkeletons = () => {
    // Tạo 1 mảng 8 ô giả lập
    return Array.from({ length: 4 }).map((_, index) => (
      <Col xs={12} sm={12} md={8} lg={6} key={index}>
        <Card className={styles.productCardSkeleton}>
          {/* Ảnh giả */}
          <Skeleton.Image className={styles.skeletonImage} active />
          {/* Text giả */}
          <Skeleton active paragraph={{ rows: 2 }} title={false} />
        </Card>
      </Col>
    ));
  };

  if (!loai) return null;
  if (!products.length && !loaiConList.length && !loading) return null;

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <h2 className={styles.title}>{loai.name}</h2>

        {/* --- Loại con --- */}
        {loaiConList.length > 0 && (
          <Space wrap className={styles.filterTabs}>
            {loaiConList.map((con) => (
              <Button
                key={con._id}
                className={`${styles.filterButton} ${
                  selectedLoaiCon === con._id ? styles.active : ""
                }`}
                onClick={() => {
                  setSelectedLoaiCon(con._id);
                  fetchSanPhamTheoLoaiCon(con._id);
                }}
              >
                {con.image && <img src={con.image} alt={con.name} />}
                {con.name}
              </Button>
            ))}
          </Space>
        )}

        {/* --- Nội dung --- */}
        {loading ? (
          <Row gutter={[24, 24]} className={styles.productGrid}>
            {renderSkeletons()}
          </Row>
        ) : products.length === 0 ? (
          <Empty description="Không có sản phẩm nào trong loại này" />
        ) : (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedLoaiCon}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.4 }}
              className={styles.rowsWrapper}
            >
              {/* --- Hàng 1 --- */}
              <div className={styles.rowSection}>
                <div className={styles.bannerCol}>
                  <img
                    src={loai?.image[0] || ""}
                    alt="Banner 1"
                    className={styles.bannerImage}
                  />
                </div>
                <div className={styles.productCol}>
                  {products.slice(0, 4).map((p) => (
                    <ProductCard key={p._id} product={p} />
                  ))}
                </div>
              </div>

              {/* --- Hàng 2 --- */}
              {products.length > 4 && (
                <div className={styles.rowSection}>
                  <div className={styles.bannerCol}>
                    <img
                      src={loai?.image[1] || ""}
                      alt="Banner 2"
                      className={styles.bannerImage}
                    />
                  </div>
                  <div className={styles.productCol}>
                    {products.slice(4, 8).map((p) => (
                      <ProductCard key={p._id} product={p} />
                    ))}
                  </div>
                </div>
              )}

              {/* --- Nút xem thêm --- */}
              {products.length > 8 && (
                <div className={styles.seeMoreWrapper}>
                  <a href="/cua-hang" className={styles.seeMoreButton}>
                    Xem thêm sản phẩm
                  </a>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default ObjectSection;
