import React, { useEffect, useMemo, useState } from "react";
import { Carousel } from "antd";
import styles from "./Banner.module.css";
import { getAllBanners } from "../../services/apiBanner";
import { getAllMaKhuyenMai } from "../../services/apiMaKhuyenMai";

const Banner = () => {
  const [dataSllider, setDataSlider] = useState([]);
  const [dataKM, setDataKM] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSlider = async () => {
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const fetchKM = async () => {
    try {
      const response = await getAllMaKhuyenMai({
        kichHoat: true,
        limit: 100,
      });
      if (response && response.data) {
        setDataKM(response.data);
      }
    } catch (error) {
      console.error("Error fetching slider data:", error);
    }
  };

  useEffect(() => {
    fetchSlider();
    fetchKM();
  }, []);

  const mainSliderImages = useMemo(() => {
    if (!dataSllider || dataSllider.length === 0) {
      return []; // Trả về mảng rỗng nếu chưa có data
    }

    // Lọc ra các banner có thuTu từ 1-4 VÀ đang hiển thị
    return (
      dataSllider
        .filter(
          (banner) =>
            banner.hienThi === true && banner.thuTu >= 1 && banner.thuTu <= 4
        )
        // Sắp xếp lại cho đúng thứ tự 1, 2, 3, 4
        .sort((a, b) => a.thuTu - b.thuTu)
    );
  }, [dataSllider]); // Chỉ chạy lại khi dataSllider thay đổi

  return (
    <div className={styles.bannerWrapper}>
      {/* ====== 1. SLIDER TỰ CHUYỂN ĐỘNG ====== */}
      <Carousel autoplay dots={false} className={styles.slider}>
        {mainSliderImages.map((item) => (
          <a href={item.linkURL || "#"} key={item._id} target="_blank">
            <div className={styles.slideContainer}>
              <img
                src={item.image}
                alt={item.mota}
                className={styles.slideImage}
              />
            </div>
          </a>
        ))}
      </Carousel>

      {/* ====== 2. THANH CHỮ CHẠY (MARQUEE) ====== */}
      <div className={styles.tickerWrapper}>
        <div className={styles.tickerContent}>
          {/* Lặp lại mảng 2 lần để tạo hiệu ứng chạy mượt mà, vô tận */}
          {[...dataKM, ...dataKM].map((item, index) => (
            <span key={index} className={styles.tickerItem}>
              {item.mota}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Banner;
