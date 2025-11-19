import React, { useEffect, useMemo, useState } from "react";
import { Row, Col } from "antd";
import styles from "./GinsengSection.module.css";
import ProductCard from "../ProductCard/ProductCard"; // Import component Card
import { getAllBanners } from "../../services/apiBanner";
import { getAllSanPham } from "../../services/apiSanPham";

// --- Dữ liệu fix cứng cho 8 sản phẩm ---
const products = [
  {
    id: 1,
    name: "Tinh chất đông trùng hạ thảo Mugunghwa - 60 gói x 30ml",
    oldPrice: "2.250.000 VND",
    newPrice: "1.990.000 VND",
    discount: "-11%",
    rating: 5,
    sold: 167,
    totalStock: 200, // Giả sử tổng là 200
    image:
      "https://kojamart.com/wp-content/uploads/2025/09/nuoc-uong-boi-bo-suc-khoe-xuong-khop-msm-hogawanwon-premium-gold-8.webp", // Thay bằng ảnh thật
  },
  {
    id: 2,
    name: "Nước uống giải rượu, kiểm soát cơn say Ready Q – 10 chai",
    oldPrice: "650.000 VND",
    newPrice: "550.000 VND",
    discount: "-17%",
    rating: 5,
    sold: 157,
    totalStock: 200,
    image:
      "https://kojamart.com/wp-content/uploads/2024/07/Nuoc-uong-hong-sam_.webp", // Thay bằng ảnh thật
  },
  {
    id: 3,
    name: "Nước uống hồng sâm KGC Vital Tonic – 10 ống x 20ml",
    oldPrice: "750.000 VND",
    newPrice: "700.000 VND",
    discount: "-7%",
    rating: 5,
    sold: 49,
    totalStock: 100,
    image: "https://kojamart.com/wp-content/uploads/2024/07/Thien-sam-bb.webp", // Thay bằng ảnh thật
  },
  {
    id: 4,
    name: "Nước uống hồng sâm Won KGC Jung Kwan Jang – 30 gói x",
    oldPrice: "1.112.000 VND",
    newPrice: "1.015.000 VND",
    discount: "-9%",
    rating: 5,
    sold: 181,
    totalStock: 200,
    image: "https://kojamart.com/wp-content/uploads/2024/07/Thien-sam-bb.webp", // Thay bằng ảnh thật
  },
  {
    id: 5,
    name: "Nước uống hỗ trợ cải thiện đường huyết trong máu",
    oldPrice: "2.750.000 VND",
    newPrice: "2.350.000 VND",
    discount: "-16%",
    rating: 5,
    sold: 136,
    totalStock: 150,
    image:
      "https://kojamart.com/wp-content/uploads/2025/10/ctkm-t11-chao-mung-ngay-nha-giao-viet-nam-20-11-cung-koja-mart-2-1.webp", // Thay bằng ảnh thật
  },
  {
    id: 6,
    name: "bbbbbbb bbbbbbbbbb",
    oldPrice: "2.750.000 VND",
    newPrice: "2.350.000 VND",
    discount: "-16%",
    rating: 5,
    sold: 136,
    totalStock: 150,
    image:
      "https://kojamart.com/wp-content/uploads/2025/10/ctkm-t11-chao-mung-ngay-nha-giao-viet-nam-20-11-cung-koja-mart-2-1.webp", // Thay bằng ảnh thật
  },
  {
    id: 7,
    name: "ccccc ccccccccc",
    oldPrice: "2.750.000 VND",
    newPrice: "2.350.000 VND",
    discount: "-16%",
    rating: 5,
    sold: 136,
    totalStock: 150,
    image:
      "https://kojamart.com/wp-content/uploads/2025/10/ctkm-t11-chao-mung-ngay-nha-giao-viet-nam-20-11-cung-koja-mart-2-1.webp", // Thay bằng ảnh thật
  },
  {
    id: 8,
    name: "ccccc ccccccccc",
    oldPrice: "2.750.000 VND",
    newPrice: "2.350.000 VND",
    discount: "-16%",
    rating: 5,
    sold: 136,
    totalStock: 150,
    image:
      "https://kojamart.com/wp-content/uploads/2025/10/ctkm-t11-chao-mung-ngay-nha-giao-viet-nam-20-11-cung-koja-mart-2-1.webp", // Thay bằng ảnh thật
  },
];

const GinsengSection = () => {
  const [dataSllider, setDataSlider] = useState([]);
  const [loadingSPMoiNhat, setLoadingSPMoiNhat] = useState(false);
  const [dataSPMoiNhat, setDataSPMoiNhat] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchSlider = async () => {
    try {
      const response = await getAllBanners({
        hienThi: true,
        limit: 999, // Lấy 999 cái, không phân trang
      });
      if (response && response.data) {
        setDataSlider(response.data);
      }
    } catch (error) {
      console.error("Error fetching slider data:", error);
    }
  };

  const fetchSPMoiNhat = async () => {
    try {
      setLoadingSPMoiNhat(true);
      const res = await getAllSanPham({
        page: 1,
        limit: 9999,
        hienThi: true,
      });
      if (res.success && res.data) {
        // 👉 Lọc chỉ sản phẩm có soLuongBan > 50
        const filtered = res.data.filter((sp) => sp.soLuongBan >= 50);
        setDataSPMoiNhat(filtered);
      }
    } catch (error) {
      console.log("lỗi load sp: ", error);
    } finally {
      setLoadingSPMoiNhat(false);
    }
  };

  // 🧭 Chạy khi mount
  useEffect(() => {
    const fetchAll = async () => {
      setLoading(true);
      await Promise.all([fetchSlider(), fetchSPMoiNhat()]);
      setLoading(false);
    };
    fetchAll();
  }, []);

  const { noiBatSPBanner } = useMemo(() => {
    const left = dataSllider.find(
      (banner) => banner.thuTu === 12 && banner.hienThi === true
    );

    return { noiBatSPBanner: left };
  }, [dataSllider]);

  // Tách mảng sản phẩm
  const productsRow1 = dataSPMoiNhat.slice(0, 3);
  const productsRow2 = dataSPMoiNhat.slice(3, 8);

  // 🚫 Không render nếu không có sản phẩm phù hợp
  if (!loading && dataSPMoiNhat.length === 0) {
    return null;
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        <h2 className={styles.title}>Sản phẩm bán chạy</h2>

        {/* --- HÀNG 1: Banner + 3 Sản phẩm --- */}
        <Row gutter={[24, 24]} className={styles.firstRow}>
          {/* Cột Banner (Trái) */}
          <Col xs={24} lg={10}>
            <a
              href={noiBatSPBanner?.linkURL || "#"}
              target="_blank"
              className={styles.promoCard}
            >
              <img
                src={noiBatSPBanner?.image}
                alt="Sản phẩm bán chạy"
                className={styles.promoImage}
              />
            </a>
          </Col>

          {/* Cột 3 Sản phẩm (Phải) */}
          <Col xs={24} lg={14}>
            <Row gutter={[24, 24]}>
              {productsRow1.map((product) => (
                // 3 cột trên desktop (24/8=3), 2 cột trên mobile (24/12=2)
                <Col xs={12} md={8} key={product.id}>
                  <ProductCard product={product} />
                </Col>
              ))}
            </Row>
          </Col>
        </Row>

        {/* --- HÀNG 2: 5 Sản phẩm (Dùng CSS Grid) --- */}
        <div className={styles.gridContainer5Col}>
          {productsRow2.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        {products.length > 8 && (
          <div className={styles.seeMoreWrapper}>
            <a href="/cua-hang" className={styles.seeMoreButton}>
              Xem thêm sản phẩm
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default GinsengSection;
