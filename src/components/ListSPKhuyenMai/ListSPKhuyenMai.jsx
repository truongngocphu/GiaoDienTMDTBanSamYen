import React, { useEffect, useState } from "react";
import { Card, Badge, Rate, Carousel } from "antd";
import styles from "./FlashSale.module.css";
import { getAllSanPham } from "../../services/apiSanPham";
import { useNavigate } from "react-router-dom";
import { convertToSlug, scrollToTop } from "../../utils/scrollUtils";

const carouselSettings = {
  dots: false,
  infinite: true, // ✅ Lặp vô hạn
  autoplay: true, // ✅ Tự chạy
  autoplaySpeed: 3500, // tốc độ 3.5s/lần
  speed: 600, // hiệu ứng trượt mượt hơn
  slidesToShow: 5,
  slidesToScroll: 1,
  pauseOnHover: true, // tạm dừng khi hover
  responsive: [
    { breakpoint: 1400, settings: { slidesToShow: 5 } },
    { breakpoint: 1200, settings: { slidesToShow: 4 } },
    { breakpoint: 992, settings: { slidesToShow: 3 } },
    { breakpoint: 767, settings: { slidesToShow: 2 } },
  ],
};

const formatCurrency = (amount) =>
  new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(
    amount || 0
  );

const FlashSale = () => {
  const [dataSP, setDataSP] = useState([]);
  const [loading, setLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
  });
  const SECONDS_IN_7_DAYS = 7 * 24 * 60 * 60;
  const navigate = useNavigate();

  // Đếm ngược 24h
  // 🕒 Đếm ngược 7 ngày (và tự reset khi hết)
  useEffect(() => {
    const SECONDS_IN_7_DAYS = 7 * 24 * 60 * 60;
    const startCountdown = () => {
      const endTime = Date.now() + SECONDS_IN_7_DAYS * 1000;
      const interval = setInterval(() => {
        const diff = endTime - Date.now();
        if (diff <= 0) {
          clearInterval(interval);
          startCountdown(); // reset lại khi hết 7 ngày
        } else {
          const d = Math.floor(diff / (1000 * 60 * 60 * 24));
          const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
          const m = Math.floor((diff / (1000 * 60)) % 60);
          const s = Math.floor((diff / 1000) % 60);
          setTimeLeft({ days: d, hours: h, minutes: m, seconds: s });
        }
      }, 1000);
      return interval;
    };

    const interval = startCountdown();
    return () => clearInterval(interval);
  }, []);

  const fetchSPMoiNhat = async () => {
    try {
      setLoading(true);
      const res = await getAllSanPham({
        page: 1,
        limit: 9999,
        hienThi: true,
        khuyenMaiHapDan: true,
      });
      if (res.success && res.data) setDataSP(res.data);
    } catch (error) {
      console.log("Lỗi load sp flash sale:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSPMoiNhat();
  }, []);

  const renderPrice = (p) => {
    if (!p.giaBan) return <span className={styles.contactPrice}>Liên hệ</span>;
    if (p.phanTramGiam > 0) {
      const newPrice = p.giaBan - (p.giaBan * p.phanTramGiam) / 100;
      return (
        <>
          <span className={styles.newPrice}>{formatCurrency(newPrice)}</span>
          <span className={styles.oldPrice}>{formatCurrency(p.giaBan)}</span>
        </>
      );
    }
    return <span className={styles.newPrice}>{formatCurrency(p.giaBan)}</span>;
  };

  const handleChiTiet = (item) => {
    const tenLoaiCon = convertToSlug(item?.loaiSanPhamCon?.name);
    const tenSP = convertToSlug(item?.name);
    navigate(
      `/${tenLoaiCon}-${item?.loaiSanPhamCon?.maLSPCon}/${tenSP}-${item?.maSP}`
    );
    scrollToTop();
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.container}>
        {/* --- HEADER --- */}
        <div className={styles.header}>
          <h2 className={styles.title}>⚡ Khuyến mãi hấp dẫn</h2>
          <div className={styles.countdown}>
            <span>Kết thúc sau:</span>
            <div className={styles.timeGroup}>
              <div className={styles.timeBox}>
                {timeLeft.days.toString().padStart(2, "0")}
              </div>
              <span>Ngày</span>
            </div>
            <div className={styles.timeGroup}>
              <div className={styles.timeBox}>
                {timeLeft.hours.toString().padStart(2, "0")}
              </div>
              <span>Giờ</span>
            </div>
            <div className={styles.timeGroup}>
              <div className={styles.timeBox}>
                {timeLeft.minutes.toString().padStart(2, "0")}
              </div>
              <span>Phút</span>
            </div>
            <div className={styles.timeGroup}>
              <div className={styles.timeBox}>
                {timeLeft.seconds.toString().padStart(2, "0")}
              </div>
              <span>Giây</span>
            </div>
          </div>
        </div>

        {/* --- SLIDER --- */}
        <Carousel
          {...carouselSettings}
          autoplay
          arrows
          className={styles.slider}
        >
          {dataSP.map((product) => (
            <div key={product._id} className={styles.slideItem}>
              <Badge.Ribbon
                text={`-${product.phanTramGiam}%`}
                color="#ff3838"
                className={styles.discountBadge}
              >
                <Card
                  onClick={() => handleChiTiet(product)}
                  className={styles.productCard}
                  cover={
                    <img
                      alt={product.name}
                      src={product.hinhAnh?.[0] || "/placeholder.png"}
                      className={styles.productImage}
                    />
                  }
                >
                  <h3 className={styles.productName}>{product.name}</h3>
                  <Rate disabled defaultValue={5} className={styles.rating} />
                  <div className={styles.priceWrapper}>
                    {renderPrice(product)}
                  </div>

                  <div className={styles.saleProgressWrapper}>
                    <span style={{ color: "green", fontWeight: "500" }}>
                      Đang mở bán
                    </span>
                    <div className={styles.saleProgress}>
                      <div
                        className={styles.saleProgressInner}
                        style={{
                          width: `${Math.min(
                            ((product.soLuongBan || 0) /
                              (product.soLuongTon +
                                (product.soLuongBan || 1))) *
                              100,
                            100
                          )}%`,
                        }}
                      />
                      <span className={styles.soldText}>
                        🔥 Đã bán {product.soLuongBan || 0}
                      </span>
                    </div>
                  </div>
                </Card>
              </Badge.Ribbon>
            </div>
          ))}
        </Carousel>
      </div>
    </div>
  );
};

export default FlashSale;
