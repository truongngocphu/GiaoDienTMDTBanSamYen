import React, { useState } from "react";
import {
  Button,
  Badge,
  Dropdown,
  Avatar,
  Empty,
  Spin,
  message,
  Tooltip,
} from "antd";
import {
  BellOutlined,
  ShoppingCartOutlined,
  UserOutlined,
  LogoutOutlined,
  ProfileOutlined,
  MenuOutlined, // 👈 Thêm icon Hamburger
} from "@ant-design/icons";
import styles from "./AdminLayout.module.css";
import { useAuth } from "../../contexts/AuthContext";
import { useNavigate } from "react-router-dom";

// Prop `onMenuClick` được truyền từ AdminLayout.jsx
const Topbar = ({ onMenuClick }) => {
  const { user, handleLogout } = useAuth();
  const navigate = useNavigate();

  // Menu cho Avatar User
  const userMenu = {
    items: [
      {
        key: "profile",
        icon: <ProfileOutlined />,
        label: "Hồ sơ của tôi",
        onClick: () => navigate("/my-account"), // 👈 Dẫn về trang tài khoản user
      },
      {
        key: "logout",
        icon: <LogoutOutlined />,
        label: "Đăng xuất",
        danger: true,
        onClick: () => {
          handleLogout();
          message.success("Bạn đã đăng xuất");
          navigate("/"); // 👈 Về trang chủ
        },
      },
    ],
  };

  // Menu cho Thông báo (demo)
  const notificationMenu = (
    <div className={styles.notificationDropdown}>
      <div className={styles.notificationHeader}>
        <h4>Thông báo</h4>
        <Button type="link" size="small">
          Xem tất cả
        </Button>
      </div>
      {/* <Empty 
        description="Không có thông báo mới" 
        className={styles.notificationEmpty} 
      /> */}
      {/* Demo 1 item thông báo */}
      <div className={styles.notificationItem}>
        <Avatar
          style={{ backgroundColor: "#1890ff" }}
          icon={<UserOutlined />}
        />
        <div className={styles.notificationItemContent}>
          <span className={styles.notificationItemName}>Người dùng mới</span>
          <span className={styles.notificationItemText}>
            "Trần Văn A" vừa đăng ký.
          </span>
        </div>
      </div>
      <div className={styles.notificationItem}>
        <Avatar
          style={{ backgroundColor: "#36d47f" }}
          icon={<ShoppingCartOutlined />}
        />
        <div className={styles.notificationItemContent}>
          <span className={styles.notificationItemName}>Đơn hàng mới</span>
          <span className={styles.notificationItemText}>
            Đơn hàng #12345 vừa được đặt.
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div className={styles.topbarContainer}>
      {/* --- Bên Trái --- */}
      <div className={styles.topbarLeft}>
        {/* Nút Hamburger (chỉ mobile) */}
        <Button
          icon={<MenuOutlined />}
          className={styles.mobileMenuButton}
          onClick={onMenuClick}
        />
        <h2 className={styles.logo}>TRANG QUẢN TRỊ</h2>
      </div>

      {/* --- Bên Phải --- */}
      <div className={styles.topbarRight}>
        <Tooltip title="Xem trang cửa hàng" color="#a10000">
          <Button
            icon={<ShoppingCartOutlined />}
            className={styles.topbarBtn}
            onClick={() => navigate("/")} // 👈 Về trang chủ
          />
        </Tooltip>

        <Dropdown
          overlay={notificationMenu}
          placement="bottomRight"
          trigger={["click"]}
        >
          <Badge count={2} color="#E73030">
            <Button icon={<BellOutlined />} className={styles.topbarBtn} />
          </Badge>
        </Dropdown>

        <Dropdown menu={userMenu} placement="bottomRight" arrow>
          <Avatar
            size="large"
            icon={<UserOutlined />}
            src={user?.avatar}
            className={styles.topbarAvatar}
          />
        </Dropdown>
      </div>
    </div>
  );
};

export default Topbar;
