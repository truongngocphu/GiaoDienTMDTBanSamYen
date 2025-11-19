import React from "react";
import { Row, Col, Form, Input, Button } from "antd";
import {
  EnvironmentOutlined,
  PhoneOutlined,
  MailOutlined,
  SendOutlined,
} from "@ant-design/icons";
import styles from "./LienHe.module.css";
import PageTitle from "../../components/PageTitle/PageTitle";

const { TextArea } = Input;

// Component nhỏ cho từng mục thông tin (cho sạch code)
const InfoItem = ({ icon, title, children }) => (
  <div className={styles.infoItem}>
    <span className={styles.infoIcon}>{icon}</span>
    <div className={styles.infoText}>
      <h5>{title}</h5>
      <p>{children}</p>
    </div>
  </div>
);

const LienHe = () => {
  return (
    <div className={styles.wrapper}>
      <PageTitle title={"Liên hệ cho chúng tôi"} />
      {/* Container 1400px căn giữa */}
      <div className={styles.container}>
        {/* Thẻ Card trắng bao bọc */}
        <div className={styles.card}>
          <Row gutter={[48, 40]}>
            {" "}
            {/* Gutter[48, 40] -> 48px ngang, 40px dọc */}
            {/* ====== CỘT 1: FORM LIÊN HỆ ====== */}
            <Col xs={24} lg={12}>
              <h2 className={styles.title}>Gửi tin nhắn cho chúng tôi</h2>
              <p className={styles.subtitle}>
                Chúng tôi sẽ phản hồi bạn trong thời gian sớm nhất.
              </p>
              <Form layout="vertical">
                <Form.Item label="Họ và tên của bạn *" required>
                  <Input size="large" placeholder="Nhập họ và tên" />
                </Form.Item>
                <Row gutter={16}>
                  <Col xs={24} md={12}>
                    <Form.Item label="Email của bạn *" required>
                      <Input size="large" placeholder="example@email.com" />
                    </Form.Item>
                  </Col>
                  <Col xs={24} md={12}>
                    <Form.Item label="Số điện thoại *" required>
                      <Input size="large" placeholder="Nhập số điện thoại" />
                    </Form.Item>
                  </Col>
                </Row>
                <Form.Item label="Nội dung tin nhắn *" required>
                  <TextArea
                    rows={6}
                    placeholder="Bạn cần hỗ trợ về vấn đề gì?"
                  />
                </Form.Item>
                <Form.Item>
                  <Button
                    type="primary"
                    size="large"
                    icon={<SendOutlined />}
                    className={styles.submitButton}
                  >
                    GỬI TIN NHẮN
                  </Button>
                </Form.Item>
              </Form>
            </Col>
            {/* ====== CỘT 2: THÔNG TIN & BẢN ĐỒ ====== */}
            <Col xs={24} lg={12}>
              <h2 className={styles.title}>Thông tin liên hệ</h2>

              {/* --- Danh sách thông tin --- */}
              <div className={styles.infoList}>
                <InfoItem icon={<EnvironmentOutlined />} title="Địa chỉ">
                  Công Ty TNHH TM DV Liên Hoàng Gia
                  <br />
                  (Địa chỉ lấy từ Google Map của bạn)
                </InfoItem>
                <InfoItem icon={<PhoneOutlined />} title="Điện thoại">
                  <a href="tel:0989360306">0989.360.306</a> (Hotline)
                  <br />
                  <a href="tel:0989360306">0989.360.306</a> (Tư vấn)
                </InfoItem>
                <InfoItem icon={<MailOutlined />} title="Email">
                  <a href="mailto:htrithanh@gmail.com">htrithanh@gmail.com</a>
                  <br />
                  {/* <a href="mailto:cskh@kojamart.com">cskh@kojamart.com</a> */}
                </InfoItem>
              </div>

              {/* --- Bản đồ Google Map --- */}
              <div className={styles.mapWrapper}>
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d21741.47752171159!2d106.60900937018096!3d10.754889858034469!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f41d541a9e1%3A0x2f5c195370ee587a!2zQ8O0bmcgVHkgVE5ISCBUTSBEViBMacOqbiBIb8OgbmcgR2lhIHwgTmjDom4gU8OibSBIw6BuIFF14buRYyB8IE5ow6JuIFPDom0gQ2jDrW5oIFBo4bun!5e1!3m2!1svi!2s!4v1762231087113!5m2!1svi!2s"
                  allowFullScreen=""
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className={styles.mapFrame} // <-- Dùng class thay vì inline style
                ></iframe>
              </div>
            </Col>
          </Row>
        </div>
      </div>
    </div>
  );
};

export default LienHe;
