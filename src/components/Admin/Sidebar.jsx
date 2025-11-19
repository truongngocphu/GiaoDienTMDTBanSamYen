import React from "react";
import { Menu } from "antd"; // 👈 SỬ DỤNG MENU CỦA ANTD
import {
  HomeOutlined,
  UserOutlined,
  FileTextOutlined,
  SettingOutlined,
  ShopOutlined,
  BarChartOutlined,
  DatabaseOutlined,
  AppstoreOutlined,
  PercentageOutlined,
  ReadOutlined,
  TeamOutlined,
  // --- THÊM CÁC ICON MỚI CHO MENU CON ---
  ShoppingCartOutlined, // (Cho Đơn hàng)
  AppstoreAddOutlined, // (Cho Loại SP)
  ReconciliationOutlined, // (Cho Loại SP Con)
  TagOutlined, // (Cho Thương hiệu)
  FireOutlined, // (Cho Công dụng)
  BlockOutlined, // (Cho Dạng SP)
  FolderOutlined, // (Cho Loại Bài viết)
  StarOutlined, // (Cho Loại Nổi Bật)
  PictureOutlined, // (Cho Banner)
  CrownOutlined, // (Cho Hạng TV)
  SmileOutlined,
  CarOutlined, // (Cho Favicon)
} from "@ant-design/icons";
import styles from "./AdminLayout.module.css";
import { useLocation, useNavigate } from "react-router-dom";

const { SubMenu } = Menu; // 👈 Dùng SubMenu cho dropdown

// Prop `onNavigate` dùng để đóng Drawer trên mobile
const Sidebar = ({ userRole, onNavigate = () => {} }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentPath = location.pathname;

  // Hàm click chung cho Menu
  const onClickMenu = (e) => {
    // e.key chính là path chúng ta đã gán
    if (e.key.startsWith("/")) {
      navigate(e.key);
      onNavigate(); // 👈 Gọi hàm để đóng Drawer
    }
  };

  // Xác định SubMenu nào đang mở
  const getOpenKeys = () => {
    if (
      currentPath.includes("san-pham") ||
      currentPath.includes("donhang") ||
      currentPath.includes("makm")
    ) {
      return ["store"];
    }
    if (
      currentPath.includes("the-loai") ||
      currentPath.includes("loaispcon") || // <-- Sửa key (từ router)
      currentPath.includes("thuong-hieu") ||
      currentPath.includes("cong-dung") || // <-- Sửa key
      currentPath.includes("dangsp")
    ) {
      return ["catalog"];
    }
    if (
      currentPath.includes("baiviet") ||
      currentPath.includes("theloaibv") || // <-- Sửa key
      currentPath.includes("banner") ||
      currentPath.includes("loai-noibat")
    ) {
      return ["content"];
    }
    if (
      currentPath.includes("nguoi-dung") ||
      currentPath.includes("hangtv") ||
      currentPath.includes("iconfavicon")
    ) {
      return ["system"];
    }
    return [];
  };

  return (
    <div className={styles.sidebarMenuWrapper}>
      {/* --- CẬP NHẬT: Logo đổi thành ảnh --- */}
      <div
        className={styles.sidebarLogo}
        onClick={() => onClickMenu({ key: "/admin" })}
      >
        {/* Bạn hãy thay thế src bằng logo admin của bạn */}
        <img
          src="/logo.jpg"
          alt="LHG Admin Logo"
          className={styles.logoImage}
        />
        <span className={styles.logoTextAdmin}>Liên Hoàng Gia</span>
      </div>

      {/* --- CẬP NHẬT: Menu đổi theme="light" --- */}
      <Menu
        theme="light" // 👈 ĐỔI THÀNH "light"
        mode="inline"
        className={styles.sidebarMenu} // Class CSS tùy chỉnh
        selectedKeys={[currentPath]} // Tự động highlight mục được chọn
        defaultOpenKeys={getOpenKeys()} // Tự động mở SubMenu cha
        onClick={onClickMenu}
      >
        {/* --- Nhóm 1: Tổng quan --- */}
        <Menu.Item key="/admin/dashboard" icon={<HomeOutlined />}>
          Tổng quan
        </Menu.Item>
        {/* <Menu.Item key="/" icon={<ShopOutlined />}>
          Trang chủ (User)
        </Menu.Item> */}

        {/* --- Nhóm 2: Admin --- */}
        {/* {userRole === "admin" && (
          <>
          </>
        )} */}
        {/* --- Dropdown 1 (ĐÃ THÊM ICON CON) --- */}
        <SubMenu key="store" icon={<ShopOutlined />} title="Quản lý Cửa hàng">
          <Menu.Item key="/admin/san-pham-admin" icon={<DatabaseOutlined />}>
            Sản phẩm
          </Menu.Item>
          <Menu.Item key="/admin/donhang-admin" icon={<ShoppingCartOutlined />}>
            Đơn hàng
          </Menu.Item>
          <Menu.Item key="/admin/makm-admin" icon={<PercentageOutlined />}>
            Mã khuyến mãi
          </Menu.Item>
          <Menu.Item key="/admin/phi-giao-hang-admin" icon={<CarOutlined />}>
            Phí giao hàng
          </Menu.Item>
        </SubMenu>

        {/* --- Dropdown 2 (ĐÃ THÊM ICON CON) --- */}
        <SubMenu
          key="catalog"
          icon={<AppstoreOutlined />}
          title="Quản lý Danh mục"
        >
          <Menu.Item key="/admin/the-loai-admin" icon={<AppstoreAddOutlined />}>
            Loại sản phẩm
          </Menu.Item>
          <Menu.Item
            key="/admin/loaispcon-admin"
            icon={<ReconciliationOutlined />}
          >
            Loại sản phẩm con
          </Menu.Item>
          <Menu.Item key="/admin/thuong-hieu-admin" icon={<TagOutlined />}>
            Thương hiệu
          </Menu.Item>
          <Menu.Item key="/admin/cong-dung-admin" icon={<FireOutlined />}>
            Công dụng
          </Menu.Item>
          <Menu.Item key="/admin/dangsp-admin" icon={<BlockOutlined />}>
            Dạng sản phẩm
          </Menu.Item>
        </SubMenu>

        {/* --- Dropdown 3 (ĐÃ THÊM ICON CON) --- */}
        <SubMenu key="content" icon={<ReadOutlined />} title="Quản lý Nội dung">
          <Menu.Item key="/admin/baiviet-admin" icon={<FileTextOutlined />}>
            Bài viết
          </Menu.Item>
          <Menu.Item key="/admin/theloaibv-admin" icon={<FolderOutlined />}>
            Loại bài viết
          </Menu.Item>
          <Menu.Item key="/admin/loai-noibat-admin" icon={<StarOutlined />}>
            Loại nổi bật
          </Menu.Item>
          <Menu.Item key="/admin/banner-admin" icon={<PictureOutlined />}>
            Ảnh Slider Trong Web
          </Menu.Item>
        </SubMenu>

        {/* --- Dropdown 4 (ĐÃ THÊM ICON CON) --- */}
        <SubMenu key="system" icon={<TeamOutlined />} title="Quản lý Hệ thống">
          <Menu.Item key="/admin/nguoi-dung-qladmin" icon={<UserOutlined />}>
            Người dùng
          </Menu.Item>
          <Menu.Item key="/admin/hangtv-admin" icon={<CrownOutlined />}>
            Hạng thành viên
          </Menu.Item>
          <Menu.Item key="/admin/iconfavicon-admin" icon={<SmileOutlined />}>
            Icon/Favicon
          </Menu.Item>
        </SubMenu>

        {/* --- Nhóm 3: Cửa hàng --- */}
        {/* <SubMenu
          key="cuahang"
          icon={<BarChartOutlined />}
          title="Kinh doanh của tôi"
        >
          <Menu.Item key="/admin/donhang-admin" icon={<ShoppingCartOutlined />}>
            Quản lý Đơn hàng
          </Menu.Item>
          <Menu.Item key="/admin/thong-ke" icon={<BarChartOutlined />}>
              Thống kê
            </Menu.Item>
        </SubMenu> */}
        {/* {userRole === "cuahang" && (
        )} */}

        {/* --- Nhóm 4: Cài đặt --- */}
        <Menu.Divider />
        <Menu.Item key="/my-account" icon={<SettingOutlined />}>
          Hồ sơ cá nhân
        </Menu.Item>
      </Menu>
    </div>
  );
};

export default Sidebar;
