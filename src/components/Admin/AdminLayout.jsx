import React, { useEffect, useState } from "react";
import { Row, Col, Drawer } from "antd"; // 👈 Thêm Drawer
import styles from "./AdminLayout.module.css";
import Sidebar from "./Sidebar";
import Topbar from "./Topbar";
import { Outlet } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext"; // 👈 Dùng để kiểm tra user
import { getAllFavicons } from "../../services/apiFavicon";

const AdminLayout = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { user } = useAuth(); // Lấy thông tin user

  useEffect(() => {
    const fetchAndSetFavicon = async () => {
      try {
        // Gọi API lấy các favicon đang hiển thị
        const res = await getAllFavicons({ hienThi: true });

        if (res.success && res.data.length > 0) {
          // Giả sử bạn muốn dùng favicon có mô tả là 'icon tab'
          // (Bạn có thể thay đổi logic tìm kiếm này)
          const faviconTab = res.data[0];

          if (faviconTab && faviconTab.image) {
            const newFaviconUrl = faviconTab.image;

            // 3. Lấy thẻ link trong <head> bằng ID
            const faviconLink = document.getElementById("favicon-link");
            const appleIconLink = document.getElementById(
              "apple-touch-icon-link"
            );

            // 4. Cập nhật đường dẫn 'href'
            if (faviconLink) {
              faviconLink.href = newFaviconUrl;
            }
            if (appleIconLink) {
              appleIconLink.href = newFaviconUrl;
            }
          }
        }
      } catch (error) {
        console.error("Lỗi khi tải favicon động:", error);
      }
    };

    fetchAndSetFavicon();
  }, []); // [] = Chỉ chạy 1 lần khi trang tải

  return (
    <div className={styles.adminLayout}>
      {/* ====== Sidebar (chỉ Desktop) ====== */}
      {/* Sidebar này sẽ bị ẩn tự động trên mobile
        bằng CSS (display: none)
      */}
      <div className={styles.sidebar}>
        <Sidebar userRole={user?.vaiTro} />
      </div>

      {/* ====== Main Wrapper (Topbar + Content) ====== */}
      <div className={styles.mainWrapper}>
        {/* Topbar */}
        <div className={styles.topbar}>
          <Topbar
            onMenuClick={() => setDrawerOpen(true)} // 👈 Prop để mở Drawer
          />
        </div>

        {/* Main Content */}
        <div className={styles.content}>
          <Outlet />
        </div>
      </div>

      {/* ====== Drawer (chỉ Mobile) ====== */}
      {/* Drawer này chứa Sidebar và chỉ hiển thị
        khi nhấn nút hamburger trên Topbar (ở chế độ mobile)
      */}
      <Drawer
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
        closable={false}
        className={styles.mobileDrawer}
        width={260} // Đặt chiều rộng cho menu
      >
        <Sidebar
          userRole={user?.vaiTro}
          onNavigate={() => setDrawerOpen(false)} // 👈 Tự động đóng khi chọn menu
        />
      </Drawer>
    </div>
  );
};

export default AdminLayout;
