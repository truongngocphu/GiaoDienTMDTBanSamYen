import React from "react";
import {
  HomeOutlined,
  AppstoreOutlined,
  PhoneOutlined,
  ShopOutlined,
} from "@ant-design/icons";
import styles from "./BottomTabs.module.css";

const BottomTabs = () => {
  return (
    <div className={styles.bottomTabs}>
      <div
        className={styles.tabItem}
        onClick={() => (window.location.href = "/")}
      >
        <HomeOutlined className={styles.icon} />
        <span className="txtIcon">Trang chủ</span>
      </div>

      <div
        className={styles.tabItem}
        onClick={() => (window.location.href = "/cua-hang")}
      >
        <AppstoreOutlined className={styles.icon} />
        <span className="txtIcon">Sản phẩm</span>
      </div>

      <div
        className={styles.tabItem}
        onClick={() => (window.location.href = "/lien-he")}
      >
        <PhoneOutlined className={styles.icon} />
        <span className="txtIcon">Liên hệ</span>
      </div>

      <div className={styles.tabItem}>
        <img
          src="https://upload.wikimedia.org/wikipedia/commons/9/91/Icon_of_Zalo.svg"
          alt="Zalo"
          className={styles.icon}
          width={25}
        />
        <span className="txtIcon">Zalo</span>
      </div>

      {/* <div
        className={styles.tabItem}
        onClick={() => (window.location.href = "/cua-hang")}
      >
        <ShopOutlined className={styles.icon} />
        <span>Cửa hàng</span>
      </div> */}
    </div>
  );
};

export default BottomTabs;
