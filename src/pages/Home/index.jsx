import { Carousel, Col, Row } from "antd";
import Banner from "../../components/Banner/Banner";
import DanhMucNoiBat from "../../components/DanhMucNoiBat/DanhMucNoiBat";
import FlashSale from "../../components/ListSPKhuyenMai/ListSPKhuyenMai";
import SPNoiBat from "../../components/SPNoiBat/SPNoiBat";
import styles from "./Home.module.css";
import styles1 from "./Slider.module.css";
import styles2 from "./ServiceFeatures.module.css";
import GinsengSection from "../../components/GinsengSection/GinsengSection";
import ObjectSection from "../../components/ObjectSection/ObjectSection";
import BlogSection from "../../components/BlogSection/BlogSection";
import { useEffect, useMemo, useState } from "react";
import { getAllBanners } from "../../services/apiBanner";
import { getAllSanPham } from "../../services/apiSanPham";
import { getAllLoaiSanPham } from "../../services/apiLoaiSanPham";
import PageTitle from "../../components/PageTitle/PageTitle";
const Home = () => {
  const features = [
    {
      id: 1,
      title: "An toàn và chất lượng",
      description:
        "Cam kết 100% chính hãng, tất cả đều có đầy đủ giấy tờ pháp lý và được kiểm định nghiêm ngặt.",
      icon: "https://bizweb.dktcdn.net/100/463/492/themes/943747/assets/why_icon1.png?1712711890619",
    },
    {
      id: 2,
      title: "Chuyên nghiệp và tận tâm",
      description:
        "Đội ngũ tư vấn giàu kinh nghiệm, hỗ trợ quý khách lựa chọn được những giải pháp sức khỏe phù hợp và ý nghĩa nhất.",
      icon: "https://bizweb.dktcdn.net/100/463/492/themes/943747/assets/why_icon2.png?1712711890619",
    },
    {
      id: 3,
      title: "Đồng hành và hỗ trợ",
      description:
        "Chúng tôi luôn đồng hành, giải đáp mọi thắc mắc trong suốt quá trình sử dụng để đảm bảo sự an tâm và hiệu quả cao nhất cho khách hàng.",
      icon: "https://bizweb.dktcdn.net/100/463/492/themes/943747/assets/why_icon3.png?1712711890619",
    },
    {
      id: 4,
      title: "Khuyến mãi và ưu đãi",
      description:
        "Liên tục mang đến các chương trình quà tặng giá trị và những đặc quyền ưu đãi hấp dẫn hàng tháng để tri ân sự tin yêu của khách hàng.",
      icon: "https://bizweb.dktcdn.net/100/463/492/themes/943747/assets/why_icon4.png?1712711890619",
    },
  ];

  const thongtindoitra = [
  {
    id: 1,
    title: "Vì sức khỏe của bạn",
    description:
      "Liên Hoàng Gia cam kết mang đến sản phẩm chất lượng cao cho sức khỏe bạn.",
    icon: "/public/chinhsach_1.webp", // Thay ảnh công ty
  },
  {
    id: 2,
    title: "Giao hàng toàn quốc",
    description: "Giao hàng tận nơi đến mọi miền trên Việt Nam.",
    icon: "/public/chinhsach_2.webp", // Thay ảnh công ty
  },
  {
    id: 3,
    title: "Phục vụ tận tâm",
    description: "Gọi Hotline: 0989 360 306 để được tư vấn và hỗ trợ ngay lập tức",
    icon: "/public/chinhsach_3.webp", // Thay ảnh công ty
  },
  {
    id: 4,
    title: "Đổi trả dễ dàng",
    description: "Đổi trả sản phẩm nếu gặp lỗi sản xuất hoặc vận chuyển",
    icon: "/public/chinhsach_4.webp", // Thay ảnh công ty
  },
];


  const [dataSllider, setDataSlider] = useState([]);
  const [loading, setLoading] = useState(false);
  const [dataSPMoiNhat, setDataSPMoiNhat] = useState([]);
  const [loadingSPMoiNhat, setLoadingSPMoiNhat] = useState(false);
  const [loaiList, setLoaiList] = useState([]);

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

  const fetchSPMoiNhat = async () => {
    try {
      setLoadingSPMoiNhat(true);
      const res = await getAllSanPham({
        page: 1,
        limit: 9999,
        sortField: "createdAt",
        sortOrder: "descend",
        hienThi: true,
      });
      if (res.success && res.data) {
        setDataSPMoiNhat(res.data);
      }
    } catch (error) {
      console.log("lỗi load sp: ", error);
    } finally {
      setLoadingSPMoiNhat(false);
    }
  };

  const fetchLoaiSanPham = async () => {
    try {
      const res = await getAllLoaiSanPham();
      if (res.success && res.data) setLoaiList(res.data);
    } catch (e) {
      console.error("Lỗi lấy loại:", e);
    }
  };

  useEffect(() => {
    fetchSlider();
    fetchSPMoiNhat();
    fetchLoaiSanPham();
  }, []);

  const { leftBanner, rightBanner, gioiThieuBanner } = useMemo(() => {
    // Tìm banner có thứ tự chính xác là 5
    const left = dataSllider.find(
      (banner) => banner.thuTu === 5 && banner.hienThi === true
    );

    // Tìm banner có thứ tự chính xác là 6
    const right = dataSllider.find(
      (banner) => banner.thuTu === 6 && banner.hienThi === true
    );

    const gt = dataSllider.find(
      (banner) => banner.thuTu === 7 && banner.hienThi === true
    );
    return { leftBanner: left, rightBanner: right, gioiThieuBanner: gt };
  }, [dataSllider]);

  const mainSliderImages1 = useMemo(() => {
    // Lọc ra các banner có thuTu từ 1-4 VÀ đang hiển thị
    return (
      dataSllider
        .filter(
          (banner) =>
            banner.hienThi === true && banner.thuTu >= 8 && banner.thuTu <= 11
        )
        // Sắp xếp lại cho đúng thứ tự 8 9 10 11
        .sort((a, b) => a.thuTu - b.thuTu)
    );
  }, [dataSllider]); // Chỉ chạy lại khi dataSllider thay đổi

  return (
    <div>
      <PageTitle title={"Hệ thống cửa hàng Sâm Cao Cấp"} />
      <Banner />
      <DanhMucNoiBat />
      <FlashSale />
      {/* sp mới nhất */}
      <SPNoiBat
        loadingSPMoiNhat={loadingSPMoiNhat}
        products={dataSPMoiNhat}
        title={"Sản phẩm mới nhất"}
      />

      {/* 2 cái ảnh banner trái + phải */}
      <div className={styles.wrapper}>
        <div className={styles.container}>
          <Row gutter={[24, 24]}>
            {/* gutter={[24, 24]} tạo khoảng cách 24px giữa các cột và các hàng */}

            {/* --- Banner 1 (Trái) --- */}
            <Col xs={24} md={12}>
              <a
                href={rightBanner?.linkURL}
                target="_blank"
                className={styles.bannerCard}
              >
                <img
                  src={leftBanner?.image}
                  alt="Sâm ngon sinh lực"
                  className={styles.bannerImage}
                />
              </a>
            </Col>

            {/* --- Banner 2 (Phải) --- */}
            <Col xs={24} md={12}>
              <a
                href={rightBanner?.linkURL}
                target="_blank"
                className={styles.bannerCard}
              >
                <img
                  src={rightBanner?.image}
                  alt="Jung Kian"
                  className={styles.bannerImage}
                />
              </a>
            </Col>
          </Row>
        </div>
      </div>

      {/* sp bán chạy */}
      <GinsengSection />

      {/* giới thiệu */}
      <div className={styles.wrapper}>
        <div className={styles.container}>
          <Row gutter={[48, 32]} align="middle">
            {/* --- CỘT 1: ẢNH --- */}
            <Col xs={24} lg={10}>
              <img
                src={gioiThieuBanner?.image}
                alt="Giới thiệu"
                className={styles.mainImage}
              />
            </Col>

            {/* --- CỘT 2: NỘI DUNG --- */}
            <Col xs={24} lg={14}>
              <div className={styles.contentWrapper}>
                <h2 className={styles.title}>Giới thiệu Liên Hoàng Gia</h2>
                <p className={styles.text} style={{ textAlign: "justify" }}>
                  Sâm Yến Liên Hoàng Gia chuyên phân phối Nhân sâm Hàn Quốc (KGC, Daedong) và Yến sào thượng hạng. Chúng tôi tự hào là đối tác tin cậy, cam kết mang đến những sản phẩm chăm sóc sức khỏe chính hãng, nguồn gốc minh bạch cho nhu cầu bồi bổ và quà tặng đẳng cấp.
                </p>
                <p className={styles.text} style={{ textAlign: "justify" }}>
                  Đội ngũ chuyên viên am hiểu sâu sắc luôn sẵn sàng tư vấn tận tâm, giúp quý khách chọn được sản phẩm phù hợp nhất. Tại showroom, sự minh bạch về thông tin và trải nghiệm dịch vụ chuẩn mực luôn được chúng tôi đặt lên hàng đầu để khách hàng an tâm tuyệt đối.
                </p>

                <h3 className={styles.subtitle}>
                  Liên Hoàng Gia – Sâm Cao Cấp Chuẩn Hàn Quốc
                </h3>

                {/* --- Lưới 4 mục nổi bật --- */}
                <Row gutter={[24, 24]}>
                  {features.map((feature) => (
                    <Col xs={24} md={12} key={feature.id}>
                      <div className={styles.featureItem}>
                        {/* Bọc icon trong div để tạo nền đỏ */}
                        <div className={styles.iconWrapper}>
                          <img
                            src={feature.icon}
                            alt={feature.title}
                            className={styles.featureIcon}
                          />
                        </div>
                        <div className={styles.featureText}>
                          <h4>{feature.title}</h4>
                          {/* Đã thêm style justify vào đây */}
                          <p style={{ textAlign: "justify" }}>{feature.description}</p>
                        </div>
                      </div>
                    </Col>
                  ))}
                </Row>
              </div>
            </Col>
          </Row>
        </div>
      </div>

      {/* sp theo loại của loại -- hiển thị list sp theo loại cha, dưới cha có loại con, ấn vào con ra sp */}
      {loaiList.map((loai) => (
        <ObjectSection key={loai._id} loai={loai} />
      ))}

      {/* slider ảnh chuyển động */}
      <div className={styles1.wrapper}>
        <div className={styles1.container}>
          <Carousel autoplay dots={true} className={styles1.slider}>
            {mainSliderImages1.map((item) => (
              <div key={item._id} className={styles1.slideItem}>
                <a href={item?.linkURL || "#"} target="_blank">
                  <img
                    src={item.image}
                    alt={item.moTa}
                    className={styles1.slideImage}
                  />
                </a>
              </div>
            ))}
          </Carousel>
        </div>
      </div>

      <BlogSection />

      {/* 4 thông tin vận chuyển - đổi trả */}
      <div className={styles2.wrapper}>
        {/* Container 1400px căn giữa */}
        <div className={styles2.container}>
          <Row gutter={[32, 32]}>
            {/* Gutter[32, 32] tạo khoảng cách ngang và dọc */}
            {thongtindoitra.map((feature) => (
              // Cấu hình responsive:
              // - lg={6}: 4 cột trên desktop
              // - sm={12}: 2 cột trên tablet
              // - xs={24}: 1 cột trên mobile
              <Col xs={24} sm={12} lg={6} key={feature.id}>
                <div className={styles2.featureItem}>
                  <div className={styles2.iconWrapper}>
                    <img
                      src={feature.icon}
                      alt={feature.title}
                      className={styles2.icon}
                    />
                  </div>
                  <div className={styles2.contentWrapper}>
                    <h4 className={styles2.title}>{feature.title}</h4>
                    <p className={styles2.description}>{feature.description}</p>
                  </div>
                </div>
              </Col>
            ))}
          </Row>
        </div>
      </div>
    </div>
  );
};
export default Home;
