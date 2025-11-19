import React, { useEffect, useState } from "react";
import { createBrowserRouter } from "react-router-dom";
import Home from "./pages/Home";
import DashboardPage from "./pages/Admin/DashboardPage";
import NotFound from "./components/NotFound";
import AdminLayout from "./components/Admin/AdminLayout";
import { Outlet } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import PublicRoute from "./components/PublicRoute/PublicRoute";
import FooterApp from "./components/Footer/FooterApp";
import { FloatButton, Tooltip } from "antd";
import { ArrowDownOutlined, ArrowUpOutlined } from "@ant-design/icons";
import "./layout.css";
import HeaderApp from "./components/Header/HeaderApp";
import ListSP from "./pages/ListSP";
import ChiTietSP from "./pages/ChiTietSP";
import Checkout from "./pages/Checkout";
import ThongTinDatHang from "./pages/ThongTinDatHang";
import LienHe from "./pages/LienHe";
import TaiKhoanCuaToi from "./pages/TaiKhoanCuaToi";
import ForbiddenPage from "./pages/Admin/ForbiddenPage/ForbiddenPage";
import UserProtectedRoute from "./components/ProtectedRoute/UserProtectedRoute";
import NguoiDung from "./pages/Admin/NguoiDung";
import MaKhuyenMai from "./pages/Admin/MaKhuyenMai";
import CongDung from "./pages/Admin/CongDung";
import DangSP from "./pages/Admin/DangSP";
import ThuongHieu from "./pages/Admin/ThuongHieu";
import LoaiSPCon from "./pages/Admin/LoaiSPCon";
import LoaiSP from "./pages/Admin/LoaiSP";
import Favicon from "./pages/Admin/Favicon";
import BannerSlider from "./pages/Admin/BannerSlider";
import HangTV from "./pages/Admin/HangTV";
import LoaiNoiBat from "./pages/Admin/LoaiNoiBat";
import LoaiBV from "./pages/Admin/LoaiBV";
import SanPham from "./pages/Admin/SanPham";
import { getAllFavicons } from "./services/apiFavicon";
import BottomTabs from "./components/BottomTabs/BottomTabs";
import PhiGiaoHang from "./pages/Admin/PhiGiaoHang";
import DonHang from "./pages/Admin/DonHang";
import ChinhSachThanhToan from "./pages/ChinhSachThanhToan";
import ChinhSachGiaoHang from "./pages/ChinhSachGiaoHang";
import ChinhSachDoiTra from "./pages/ChinhSachDoiTra";
import BaoMatThongTin from "./pages/BaoMatThongTin";
import BaiViet from "./pages/Admin/BaiViet";
import BaiVietHay from "./pages/BaiVietHay";
import ChiTietBV from "./pages/ChiTietBV";

const SCROLL_THRESHOLD = 80; // px

const Layout = () => {
  const [atTop, setAtTop] = useState(true);

  useEffect(() => {
    const onScroll = () => {
      const y = window.pageYOffset || document.documentElement.scrollTop;
      setAtTop(y <= SCROLL_THRESHOLD);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const scrollToTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const scrollToBottom = () => {
    const doc = document.documentElement;
    window.scrollTo({
      top: doc.scrollHeight - doc.clientHeight,
      behavior: "smooth",
    });
  };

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
    <>
      <HeaderApp />
      <Outlet />
      <FooterApp />
      <BottomTabs />

      {/* FAB cuộn nhanh */}
      <Tooltip
        title={atTop ? "Xuống chân trang" : "Lên đầu trang"}
        color="#7F00FF"
      >
        <FloatButton
          className="fab-scroll btn-cuon-trang" // 👈 thêm class riêng
          type="default" // 👈 KHÔNG dùng primary
          shape="circle" // hoặc "square"
          icon={atTop ? <ArrowDownOutlined /> : <ArrowUpOutlined />}
          //   tooltip={atTop ? "Xuống chân trang" : "Lên đầu trang"}
          onClick={atTop ? scrollToBottom : scrollToTop}
          style={{ right: 24, bottom: 100 }}
        />
      </Tooltip>
    </>
  );
};

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    errorElement: <NotFound />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: "/:categorycon/:slugId",
        element: <ChiTietSP />,
      },
      {
        path: "cua-hang",
        element: <ListSP />, // hiển thị tất cả sản phẩm
      },
      {
        path: "cua-hang/:slugId",
        element: <ListSP />, // hiển thị sản phẩm theo loại nổi bật
      },
      {
        path: "lien-he",
        element: <LienHe />,
      },
      {
        path: "chinh-sach-tt",
        element: <ChinhSachThanhToan />,
      },
      {
        path: "chinh-sach-giao-hang",
        element: <ChinhSachGiaoHang />,
      },
      {
        path: "doi-tra",
        element: <ChinhSachDoiTra />,
      },
      {
        path: "bao-mat-tt",
        element: <BaoMatThongTin />,
      },
      {
        path: "bai-viet-hay",
        element: <BaiVietHay />,
      },
      {
        path: "bai-viet-hay/:bvId",
        element: <ChiTietBV />,
      },
      {
        path: "my-account",
        element: <UserProtectedRoute />,
        children: [
          {
            index: true,
            element: <TaiKhoanCuaToi />,
          },
          // Thêm các route con của my-account ở đây (nếu có)
          // ví dụ: { path: "doi-mat-khau", element: <DoiMatKhau /> }
        ],
      },
      {
        path: "gio-hang",
        element: <UserProtectedRoute />,
        children: [
          {
            index: true,
            element: <Checkout />,
          },
        ],
      },
      {
        path: "dat-hang",
        element: <UserProtectedRoute />,
        children: [
          {
            index: true,
            element: <ThongTinDatHang />,
          },
        ],
      },
    ],
  },

  //   {
  //     path: "/admin",
  //     element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />, // bọc bằng ProtectedRoute để ngăn chặn khi chưa login
  //     children: [
  //       {
  //         element: <AdminLayout />, // layout admin
  //         children: [
  //           { index: true, element: <DashboardPage /> },
  //           { path: "403", element: <ForbiddenPage /> },
  //           {
  //             path: "dashboard",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <DashboardPage /> }],
  //           },
  //           {
  //             path: "nguoi-dung-qladmin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <NguoiDung /> }],
  //           },
  //           {
  //             path: "makm-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <MaKhuyenMai /> }],
  //           },
  //           {
  //             path: "cong-dung-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <CongDung /> }],
  //           },
  //           {
  //             path: "dangsp-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <DangSP /> }],
  //           },
  //           {
  //             path: "thuong-hieu-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <ThuongHieu /> }],
  //           },
  //           {
  //             path: "loaispcon-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <LoaiSPCon /> }],
  //           },
  //           {
  //             path: "the-loai-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <LoaiSP /> }],
  //           },
  //           {
  //             path: "iconfavicon-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <Favicon /> }],
  //           },
  //           {
  //             path: "banner-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <BannerSlider /> }],
  //           },
  //           {
  //             path: "hangtv-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <HangTV /> }],
  //           },
  //           {
  //             path: "loai-noibat-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <LoaiNoiBat /> }],
  //           },
  //           {
  //             path: "theloaibv-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <LoaiBV /> }],
  //           },
  //           {
  //             path: "san-pham-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <SanPham /> }],
  //           },
  //           {
  //             path: "phi-giao-hang-admin",
  //             element: <ProtectedRoute allowedRoles={["admin"]} />,
  //             children: [{ index: true, element: <PhiGiaoHang /> }],
  //           },
  //           {
  //             path: "donhang-admin",
  //             element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
  //             children: [{ index: true, element: <DonHang /> }],
  //           },
  //         ],
  //       },
  //     ],
  //   },

  {
    path: "/admin",
    element: <ProtectedRoute allowedRoles={["admin", "cuahang"]} />,
    children: [
      {
        element: <AdminLayout />,
        children: [
          { index: true, element: <DashboardPage /> },
          { path: "403", element: <ForbiddenPage /> },

          {
            path: "dashboard",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/dashboard"
              />
            ),
            children: [{ index: true, element: <DashboardPage /> }],
          },
          {
            path: "donhang-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/donhang-admin"
              />
            ),
            children: [{ index: true, element: <DonHang /> }],
          },
          {
            path: "cong-dung-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/cong-dung-admin"
              />
            ),
            children: [{ index: true, element: <CongDung /> }],
          },

          {
            path: "makm-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/makm-admin"
              />
            ),
            children: [{ index: true, element: <MaKhuyenMai /> }],
          },

          {
            path: "iconfavicon-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/iconfavicon-admin"
              />
            ),
            children: [{ index: true, element: <Favicon /> }],
          },

          {
            path: "dangsp-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/dangsp-admin"
              />
            ),
            children: [{ index: true, element: <DangSP /> }],
          },

          {
            path: "thuong-hieu-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/thuong-hieu-admin"
              />
            ),
            children: [{ index: true, element: <ThuongHieu /> }],
          },

          {
            path: "loaispcon-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/loaispcon-admin"
              />
            ),
            children: [{ index: true, element: <LoaiSPCon /> }],
          },

          {
            path: "the-loai-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/the-loai-admin"
              />
            ),
            children: [{ index: true, element: <LoaiSP /> }],
          },

          // ADMIN ONLY
          {
            path: "nguoi-dung-qladmin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/nguoi-dung-qladmin"
              />
            ),
            children: [{ index: true, element: <NguoiDung /> }],
          },

          {
            path: "banner-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/banner-admin"
              />
            ),
            children: [{ index: true, element: <BannerSlider /> }],
          },

          {
            path: "hangtv-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/hangtv-admin"
              />
            ),
            children: [{ index: true, element: <HangTV /> }],
          },

          {
            path: "loai-noibat-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/loai-noibat-admin"
              />
            ),
            children: [{ index: true, element: <LoaiNoiBat /> }],
          },

          {
            path: "theloaibv-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin"]}
                requiredPermission="/admin/theloaibv-admin"
              />
            ),
            children: [{ index: true, element: <LoaiBV /> }],
          },
          {
            path: "baiviet-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/baiviet-admin"
              />
            ),
            children: [{ index: true, element: <BaiViet /> }],
          },

          {
            path: "san-pham-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/san-pham-admin"
              />
            ),
            children: [{ index: true, element: <SanPham /> }],
          },

          {
            path: "phi-giao-hang-admin",
            element: (
              <ProtectedRoute
                allowedRoles={["admin", "cuahang"]}
                requiredPermission="/admin/phi-giao-hang-admin"
              />
            ),
            children: [{ index: true, element: <PhiGiaoHang /> }],
          },
        ],
      },
    ],
  },
]);

export default router;
