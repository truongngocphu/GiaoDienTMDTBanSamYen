import React, { useEffect, useState } from "react";
import { Layout, Row, Col, Input, Button, Space } from "antd";
import { FacebookFilled, YoutubeFilled, MailOutlined } from "@ant-design/icons";
import styles from "./FooterApp.module.css";
import { getAllLoaiSanPham } from "../../services/apiLoaiSanPham";

const { Footer } = Layout;

const FooterApp = () => {
  const [categoryData, setCategoryData] = useState([]);

  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        const categoryRes = await getAllLoaiSanPham({ limit: 100 });

        if (categoryRes.success) {
          setCategoryData(categoryRes.data);
        }
      } catch (error) {
        console.error("Lỗi tải data cho Mega Menu:", error);
      } finally {
      }
    };
    fetchMenuData();
  }, []);
  return (
    <Footer className={styles.footerWrapper}>

      {/* ===================== 1. THANH ĐĂNG KÝ (TOP BAR) ===================== */}
      <div className={styles.footerTop}>
        <div className={styles.footerContainer}>
          <Row justify="space-between" align="middle" gutter={[16, 16]}>

            {/* --- FORM ĐĂNG KÝ EMAIL --- */}
            <Col xs={24} md={10}>
              <Space.Compact className={styles.subscribeInput}>
                <Input prefix={<MailOutlined />} placeholder="Email" />
                <Button type="primary">ĐĂNG KÝ</Button>
              </Space.Compact>
            </Col>

            {/* --- SOCIAL ICONS --- */}
            <Col xs={24} md={12}>
              <Space size="middle" align="center" className={styles.socialLinks}>
                <span className={styles.socialText}>Kết nối với chúng tôi:</span>

                <a href="https://zalo.me/0989360306" target="_blank" rel="noopener noreferrer" className={styles.socialIcon}>
                  <img src="/icon_zalo.png" alt="Zalo" className={styles.iconconnect} />
                </a>

                <a href="https://www.facebook.com/profile.php?id=61571888096845" target="_blank" rel="noopener noreferrer"  className={styles.socialIcon}>
                  <img src="/icon_facebook.png" alt="Facebook" className={styles.iconconnect} />
                </a>
                <a href="https://shopee.vn/htrithanh?categoryId=100001&entryPoint=ShopByPDP&itemId=28876327991&upstream=search" target="_blank" rel="noopener noreferrer"  className={styles.socialIcon}>
                  <img src="/icon_shopee.png" alt="Shopee" className={styles.iconconnect} />
                </a>
              </Space>
            </Col>

          </Row>
        </div>
      </div>

      {/* ===================== 2. MAIN FOOTER (THÔNG TIN) ===================== */}
      <div className={styles.footerMain}>
        <div className={styles.footerContainer}>
          <Row gutter={[48, 32]}>

            {/* ===================== CỘT 1 ===================== */}
            <Col xs={24} md={8} className={styles.footerCol}>
              <img src="/logo.jpg" alt="logo" width={150} style={{ marginBottom: 12 }} />

              <p className={styles.footerLine}>
                <img src="/icon_address.png" alt="Address" className={styles.lineIcon} />
                <strong>764A Hồng Bàng, Phường Minh Phụng, TP Hồ Chí Minh</strong>
              </p>

              <p className={styles.footerLine}>
                <img src="/icon_tel.png" alt="Tel" className={styles.lineIcon} />
                <strong>0989.360.306</strong>
              </p>

              <p className={styles.footerLine}>
                <img src="/icon_mail.png" alt="Mail" className={styles.lineIcon} />
                <strong>htrithanh@gmail.com</strong>
              </p>


              <Space size="small" style={{ marginTop: 12 }}>
                <a
                  href="http://online.gov.vn/Website/chi-tiet-128894"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img
                    src="/bocongthuong.jpg"
                    alt="Đã thông báo Bộ Công Thương"
                    className={styles.badgeImage}
                  />
                </a>
              </Space>
            </Col>


            {/* ===================== CỘT 2 ===================== */}
            <Col xs={24} md={10}>
              <Row gutter={[24, 24]}>

                {/* DANH MỤC */}
                <Col xs={12}>
                  <h3 className={styles.footerTitle}>Danh mục sản phẩm</h3>
                  <ul className={styles.footerLinkList}>
                    {categoryData?.map((item, index) => (
                      <li key={index}>
                        <a href="/cua-hang">{item.name}</a>
                      </li>
                    ))}
                  </ul>
                </Col>

                {/* CHÍNH SÁCH */}
                <Col xs={12}>
                  <h3 className={styles.footerTitle}>Chính sách</h3>
                  <ul className={styles.footerLinkList}>
                    <li>
                      <a href="/chinh-sach-tt">Chính sách thanh toán</a>
                    </li>
                    <li>
                      <a href="/chinh-sach-giao-hang">Chính sách giao hàng</a>
                    </li>
                    <li>
                      <a href="/doi-tra">Chính sách đổi trả</a>
                    </li>
                    <li>
                      <a href="/bao-mat-tt">Bảo mật thông tin</a>
                    </li>
                  </ul>
                </Col>
              </Row>
            </Col>

            {/* ===================== CỘT 3 ===================== */}
            <Col xs={24} md={6} className={styles.footerCol}>
              <h3 className={styles.footerTitle}>Tổng đài hỗ trợ</h3>
              <p className={styles.supportHotline}>0989.360.306 (24/7)</p>


              <h3 className={styles.footerTitle}>Phương thức thanh toán</h3>
              <Space size="small">
                <img src="/icon_momo.webp" alt="Momo" className={styles.paymentIcon} />
                <img src="/icon_visa.png" alt="Visa" className={styles.paymentIcon} />
                <img src="/icon_mastercard.png" alt="Mastercard" className={styles.paymentIcon} />
              </Space>
            </Col>
          </Row>
        </div>
      </div>

      {/* ===================== 3. COPYRIGHT ===================== */}
      <div className={styles.footerBottom}>
        <div className={styles.footerContainer}>
          <p>2025 © Bản quyền thuộc về Công ty TM DV Liên Hoàng Gia - TNP</p>
        </div>
      </div>

      {/* ===================== 4. GOOGLE MAP ===================== */}
      <div className={styles.mapWrapper}>
        <iframe
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d21741.47752171159!2d106.60900937018096!3d10.754889858034469!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f41d541a9e1%3A0x2f5c195370ee587a!2zQ8O0bmcgVHkgVE5ISCBUTSBEViBMacOqbiBIb8OgbmcgR2lhIHwgTmjDom4gU8OibSBIw6BuIFF14buRYyB8IE5ow6JuIFPDom0gQ2jDrW5oIFBo4bun!5e1!3m2!1svi!2s!4v1762231087113!5m2!1svi!2s"
          width="100%"
          height="400" // Chiều cao phù hợp cho footer
          allowFullScreen=""
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
        ></iframe>

      </div>
    </Footer>

  );
};

export default FooterApp;
