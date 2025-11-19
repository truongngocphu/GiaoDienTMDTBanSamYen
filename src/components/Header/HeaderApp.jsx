import React, { useEffect, useRef, useState, useMemo } from "react";
import {
  Layout,
  Row,
  Col,
  Input,
  Space,
  Button,
  Badge,
  Menu,
  Drawer,
  Dropdown,
  Avatar,
  Spin,
  Empty, // 👈 Thêm Empty
} from "antd";
import {
  PhoneOutlined,
  GlobalOutlined,
  SearchOutlined,
  BellOutlined,
  ShoppingCartOutlined,
  DownOutlined,
  MenuOutlined,
  EnvironmentOutlined,
  HomeOutlined,
  ShoppingOutlined,
  GiftOutlined,
  ReadOutlined,
  TeamOutlined,
  NotificationOutlined,
  CloseOutlined,
  LoginOutlined,
  UserAddOutlined,
  UserOutlined,
  LogoutOutlined,
} from "@ant-design/icons";
import styles from "./HeaderApp.module.css";
import { SwitchTransition, CSSTransition } from "react-transition-group";
import LoginModal from "../LoginModal/LoginModal";
import { useLocation, useNavigate } from "react-router-dom";
import { scrollToTop } from "../../utils/scrollUtils";
import { useAuth } from "../../contexts/AuthContext";

// --- API ---
import { getAllLoaiSanPham } from "../../services/apiLoaiSanPham";
// 👈 Đảm bảo bạn đã export hàm này
import { getSanPhamTheoLoaiCon } from "../../services/apiSanPham";
import ProductCard from "../ProductCard/ProductCard";
import { layGioHang } from "../../services/apiGioHang";

const { Header } = Layout;
const { Search } = Input;

// --- CẬP NHẬT: Component Mega Menu mới (Logic phức tạp) ---
const ProductMegaMenu = ({
  categories, // Danh sách Loại Cha (đã populate Loại Con)
  loading,
  onNavigate, // Hàm để điều hướng
}) => {
  const [activeParent, setActiveParent] = useState(null); // Loại Cha đang hover
  const [activeSubCat, setActiveSubCat] = useState(null); // Loại Con đang hover
  const [products, setProducts] = useState([]);
  const [productLoading, setProductLoading] = useState(false);

  // 1. Khi component mount, chọn mục cha đầu tiên
  useEffect(() => {
    if (categories.length > 0 && !activeParent) {
      setActiveParent(categories[0]);
    }
  }, [categories, activeParent]);

  // 2. Khi mục cha thay đổi, chọn mục con đầu tiên
  useEffect(() => {
    if (activeParent && activeParent.loaiCon.length > 0) {
      setActiveSubCat(activeParent.loaiCon[0]);
    } else {
      setActiveSubCat(null);
    }
  }, [activeParent]); // Chạy lại khi 'activeParent' thay đổi

  // 3. Khi mục con thay đổi, GỌI API LẤY SẢN PHẨM
  useEffect(() => {
    if (!activeSubCat) {
      setProducts([]); // Xóa sản phẩm nếu không có loại con
      return;
    }

    const fetchProducts = async () => {
      setProductLoading(true);
      try {
        // Gọi API lấy SP theo Loại Con
        const res = await getSanPhamTheoLoaiCon(activeSubCat._id, {
          limit: 4, // Chỉ lấy 4 sản phẩm
          hienThi: true,
        });
        if (res.success) {
          setProducts(res.data);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Lỗi tải SP cho Mega Menu:", error);
      } finally {
        setProductLoading(false);
      }
    };

    fetchProducts();
  }, [activeSubCat]); // Chạy lại khi 'activeSubCat' (loại con) thay đổi

  if (loading) {
    return (
      <div className={styles.megaMenuLoading}>
        <Spin size="large" />
      </div>
    );
  }

  return (
    <div className={styles.megaMenuWrapper}>
      <Row>
        {/* === Cột 1: Danh mục cha === */}
        <Col span={6} className={styles.parentCategoryList}>
          {categories.map((parent) => (
            <div
              key={parent._id}
              className={`${styles.parentCategoryItem} ${
                activeParent?._id === parent._id ? styles.activeParent : ""
              }`}
              onMouseEnter={() => setActiveParent(parent)} // 👈 Cập nhật Cha khi hover
            >
              {parent.name}
            </div>
          ))}
        </Col>

        {/* === Cột 2: Danh mục con + Sản phẩm === */}
        <Col span={18} className={styles.subCategoryPanel}>
          {/* 1. Danh mục con (Các nút Tab) */}
          <div className={styles.subCategoryList}>
            {activeParent?.loaiCon.map((sub) => (
              <Button
                key={sub._id}
                type="text"
                className={`${styles.subCategoryItem} ${
                  activeSubCat?._id === sub._id
                    ? styles.activeSubCategoryItem
                    : ""
                }`}
                onMouseEnter={() => setActiveSubCat(sub)} // 👈 Cập nhật Con khi hover
                // onClick={() => onNavigate(`/cua-hang?category=${sub._id}`)} // 👈 Điều hướng khi click
              >
                {/* {sub.image && <img src={sub.image} alt={sub.name} />} */}
                {sub.name}
              </Button>
            ))}
          </div>

          {/* 2. Sản phẩm nổi bật (theo Loại Con) */}
          <h4 className={styles.featuredTitle}>
            Sản phẩm nổi bật
            {activeSubCat ? ` ( ${activeSubCat.name} )` : ""}
          </h4>
          <div className={styles.featuredProducts}>
            {productLoading ? (
              <div className={styles.productLoadingWrapper}>
                <Spin />
              </div>
            ) : (
              <Row gutter={[16, 16]}>
                {products.length > 0 ? (
                  products.map((product) => (
                    <Col span={6} key={product._id}>
                      <ProductCard product={product} />
                    </Col>
                  ))
                ) : (
                  <Col span={24} style={{ padding: "20px 0" }}>
                    <Empty description="Không tìm thấy sản phẩm nổi bật." />
                  </Col>
                )}
              </Row>
            )}
          </div>
        </Col>
      </Row>
    </div>
  );
};
// --- KẾT THÚC COMPONENT MEGA MENU ---

const HeaderApp = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [currentTypedText, setCurrentTypedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const typingTimeoutRef = useRef(null);
  const [openLogin, setOpenLogin] = useState(false);
  const navigate = useNavigate();
  const { user, isLoggedIn, handleLogout, token } = useAuth();
  const [cartCount, setCartCount] = useState(0);

  // --- State cho Mega Menu ---
  const [menuLoading, setMenuLoading] = useState(true);
  const [categoryData, setCategoryData] = useState([]);
  // (Không cần bestSellers ở đây nữa, vì logic đã chuyển vào ProductMegaMenu)

  // --- Fetch data cho Mega Menu (CHỈ LẤY LOẠI SP) ---
  useEffect(() => {
    const fetchMenuData = async () => {
      try {
        setMenuLoading(true);
        // Gọi API lấy danh mục (phải populate 'loaiCon' từ backend)
        const categoryRes = await getAllLoaiSanPham({ limit: 100 });

        if (categoryRes.success) {
          // Lọc ra các mục cha có loại con
          const validCategories = categoryRes.data.filter(
            (cat) => cat.loaiCon && cat.loaiCon.length > 0
          );
          setCategoryData(validCategories);
        }
      } catch (error) {
        console.error("Lỗi tải data cho Mega Menu:", error);
      } finally {
        setMenuLoading(false);
      }
    };
    fetchMenuData();
  }, []);

  // Hàm điều hướng khi click
  const handleNavigate = (path) => {
    scrollToTop();
    navigate(path);
    // (Logic đóng Dropdown nếu cần, nhưng antd tự xử lý)
  };

  // Định nghĩa nội dung cho dropdown "Sản phẩm"
  const subMenuSanPham = (
    <ProductMegaMenu
      categories={categoryData}
      loading={menuLoading}
      onNavigate={handleNavigate} // 👈 Truyền hàm điều hướng
    />
  );

  // (Các hàm, state, useEffect, menu... còn lại giữ nguyên)
  const showDrawer = () => {
    setDrawerOpen(true);
  };
  const onDrawerClose = () => {
    setDrawerOpen(false);
  };
  const onClose = () => {
    setOpenLogin(false);
    setDrawerOpen(false);
  };
  const wordsToType = useRef([
    "Phòng ngừa tai biến đột quỵ",
    "Tìm sâm chính phủ Hàn Quốc",
    "Quà tặng doanh nghiệp cao cấp",
  ]);
  const baseMobileMenuItems = [
    { key: "/", label: "Trang chủ", icon: <HomeOutlined /> },
    {
      key: "/cua-hang",
      label: (
        <label
        //   onClick={() => {
        //     navigate("/cua-hang");
        //     setDrawerOpen(false);
        //     scrollToTop();
        //   }}
        >
          Sản phẩm
        </label>
      ),
      icon: <ShoppingOutlined />,
      //   children: [
      //     { key: "/cua-hang?loai=p1", label: "Nhân Sâm Hàn Quốc" },
      //     { key: "/cua-hang?loai=p2", label: "Tinh dầu thông đỏ" },
      //   ],
    },
    // { key: "/gifts", label: "Quà tặng doanh nghiệp", icon: <GiftOutlined /> },
    // { key: "/sinsam", label: "Tìm hiểu Nhân Sâm", icon: <ReadOutlined /> },
    // { key: "/partner", label: "Hợp tác kinh doanh", icon: <TeamOutlined /> },
    {
      key: "/bai-viet-hay",
      label: "Tin tức & Sự kiện",
      icon: <NotificationOutlined />,
    },
    { key: "/lien-he", label: "Liên hệ", icon: <PhoneOutlined /> },
  ];
  useEffect(() => {
    const handleTyping = () => {
      const currentWord = wordsToType.current[currentWordIndex];
      if (isDeleting) {
        setCurrentTypedText(
          currentWord.substring(0, currentTypedText.length - 1)
        );
        if (currentTypedText.length === 0) {
          setIsDeleting(false);
          setCurrentWordIndex(
            (prevIndex) => (prevIndex + 1) % wordsToType.current.length
          );
        }
      } else {
        setCurrentTypedText(
          currentWord.substring(0, currentTypedText.length + 1)
        );
        if (currentTypedText.length === currentWord.length) {
          typingTimeoutRef.current = setTimeout(() => {
            setIsDeleting(true);
          }, 1500);
          return;
        }
      }
    };
    const typingSpeed = isDeleting ? 50 : 120;
    typingTimeoutRef.current = setTimeout(handleTyping, typingSpeed);
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [currentTypedText, isDeleting, currentWordIndex]);
  const topBarTexts = useRef([
    "Rất nhiều ưu đãi và chương trình khuyến mãi đang chờ đợi",
    "FREESHIP toàn quốc cho đơn hàng từ 500K",
    "Chào mừng bạn! Khám phá ngay hàng ngàn ưu đãi hấp dẫn.",
  ]);
  const [topBarIndex, setTopBarIndex] = useState(0);
  useEffect(() => {
    const textInterval = setInterval(() => {
      setTopBarIndex(
        (prevIndex) => (prevIndex + 1) % topBarTexts.current.length
      );
    }, 3000);
    return () => clearInterval(textInterval);
  }, []);
  const userMenu = (
    <Menu
      onClick={({ key }) => {
        if (key === "logout") {
          handleLogout();
        } else if (key === "profile") {
          navigate("/my-account");
        } else if (key === "admin") {
          navigate("/admin");
        }
      }}
    >
      <Menu.Item key="profile" icon={<UserOutlined />}>
        Quản lý cá nhân
      </Menu.Item>
      {(user?.vaiTro === "admin" || user?.vaiTro === "cuahang") && (
        <Menu.Item key="admin" icon={<UserOutlined />}>
          Quản lý hệ thống
        </Menu.Item>
      )}
      <Menu.Divider />
      <Menu.Item key="logout" danger>
        Đăng xuất
      </Menu.Item>
    </Menu>
  );
  const mobileMenuItems = [...baseMobileMenuItems];
  if (isLoggedIn) {
    mobileMenuItems.push(
      { type: "divider" },
      { key: "/my-account", label: "Tài khoản của tôi", icon: <UserOutlined /> }
    );
    if (user?.vaiTro === "admin" || user?.vaiTro === "cuahang") {
      mobileMenuItems.push({
        key: "/admin",
        label: "Quản lý hệ thống",
        icon: <UserOutlined />,
      });
    }
    mobileMenuItems.push({
      key: "logout",
      label: "Đăng xuất",
      icon: <LogoutOutlined />,
      danger: true,
    });
  }

  const location = useLocation();
  const [searchValue, setSearchValue] = useState("");

  useEffect(() => {
    // Khi URL không có param "search", reset ô tìm kiếm
    const params = new URLSearchParams(location.search);
    const s = params.get("search");
    if (!s) setSearchValue("");
  }, [location.search]);

  //   Lắng nghe sự kiện cart_updated ở bên trang chi tiết vừa dispatch khi thêm vào giỏ hàng
  const fetchCartCount = async () => {
    if (!isLoggedIn || !user?._id) {
      setCartCount(0);
      return;
    }

    try {
      const res = await layGioHang(token);

      if (res.success && res.data?.sanPhams) {
        const totalItems = res.data.sanPhams.reduce(
          (sum, item) => sum + item.soLuong,
          0
        );
        setCartCount(totalItems);
      }
    } catch (error) {
      console.error("Lỗi lấy giỏ hàng:", error);
    }
  };
  useEffect(() => {
    const updateCartCount = async () => {
      if (!isLoggedIn || !user?._id) return setCartCount(0);
      try {
        const res = await layGioHang(token);
        if (res.success && res.data?.sanPhams) {
          const totalItems = res.data.sanPhams.reduce(
            (sum, item) => sum + item.soLuong,
            0
          );
          setCartCount(totalItems);
        } else setCartCount(0);
      } catch {
        setCartCount(0);
      }
    };

    // ✅ Gọi khi login, khi đặt hàng, hoặc khi có sự kiện giỏ hàng
    window.addEventListener("cart_updated", updateCartCount);
    window.addEventListener("user_logged_in", updateCartCount);

    // ✅ Gọi 1 lần khi Header mount (nếu đã login)
    updateCartCount();

    return () => {
      window.removeEventListener("cart_updated", updateCartCount);
      window.removeEventListener("user_logged_in", updateCartCount);
    };
  }, [isLoggedIn, user, token]);

  return (
    <>
      <Header className={styles.headerWrapper}>
        {/* Top Bar */}
        <div className={`${styles.topBar} ${styles.desktopOnly}`}>
          <div className={styles.headerContainer}>
            <Row justify="space-between" align="middle">
              <Col>
                <div className={styles.topBarTextWrapper}>
                  <SwitchTransition mode="out-in">
                    <CSSTransition
                      key={topBarIndex}
                      addEndListener={(node, done) =>
                        node.addEventListener("transitionend", done, false)
                      }
                      classNames={{
                        enter: styles.fadeEnter,
                        enterActive: styles.fadeEnterActive,
                        exit: styles.fadeExit,
                        exitActive: styles.fadeExitActive,
                      }}
                    >
                      <span className={styles.topBarText}>
                        {topBarTexts.current[topBarIndex]}
                      </span>
                    </CSSTransition>
                  </SwitchTransition>
                </div>
              </Col>
              <Col>
                <Space size="large" className={styles.topBarLinks}>
                  {isLoggedIn ? (
                    <Dropdown overlay={userMenu} placement="bottomRight" arrow>
                      <a
                        onClick={(e) => e.preventDefault()}
                        className={styles.userDropdownTrigger}
                      >
                        <UserOutlined />
                        <span>Tài khoản của tôi</span>
                        <DownOutlined
                          style={{ fontSize: "10px", marginLeft: "4px" }}
                        />
                      </a>
                    </Dropdown>
                  ) : (
                    <a onClick={() => setOpenLogin(true)}>Đăng nhập</a>
                  )}
                  <span>Hotline đặt hàng</span>
                  <a href="tel:0989360306" className={styles.hotline}>
                    <PhoneOutlined /> 0989.360.306
                  </a>
                  <a href="#">
                    <GlobalOutlined /> Tiếng Việt
                  </a>
                </Space>
              </Col>
            </Row>
          </div>
        </div>

        {/* Middle Bar */}
        <div className={styles.middleBar}>
          <div className={styles.headerContainer}>
            <Row justify="space-between" align="middle" wrap={false}>
              <Col className={styles.mobileOnly}>
                <Button
                  type="text"
                  icon={<MenuOutlined />}
                  onClick={showDrawer}
                  className={styles.mobileMenuButton}
                />
              </Col>
              <a href="/" className={styles.logoContainer}>
                <h3 className={styles.logoText}>Liên Hoàng Gia</h3>
              </a>
              <Col
                flex="auto"
                className={`${styles.searchCol} ${styles.desktopOnly}`}
              >
                <Search
                  value={searchValue}
                  onChange={(e) => setSearchValue(e.target.value)}
                  placeholder={currentTypedText}
                  enterButton={<SearchOutlined />}
                  size="large"
                  style={{ border: "none" }}
                  onSearch={(value) => {
                    if (value.trim() !== "") {
                      scrollToTop();
                      navigate(
                        `/cua-hang?search=${encodeURIComponent(value.trim())}`
                      );
                    }
                  }}
                />
              </Col>
              <Col flex="280px" className={styles.middleRight}>
                <Space size="large" align="center">
                  {/* <Badge
                    count={5}
                    offset={[-5, 5]}
                    className={styles.desktopOnly}
                  >
                    <EnvironmentOutlined className={styles.icon} />
                  </Badge> */}
                  <BellOutlined
                    className={`${styles.icon} ${styles.desktopOnly}`}
                  />
                  <Badge count={cartCount} offset={[0, 5]}>
                    <Button
                      type="primary"
                      className={styles.cartButton}
                      onClick={() => navigate("/gio-hang")}
                    >
                      <ShoppingCartOutlined />
                      <span className={styles.desktopOnly}>Giỏ hàng</span>
                    </Button>
                  </Badge>
                </Space>
              </Col>
            </Row>
          </div>
        </div>

        {/* Mobile Search */}
        <div className={`${styles.mobileSearchSection} ${styles.mobileOnly}`}>
          <div className={styles.headerContainer}>
            <Search
              value={searchValue}
              onChange={(e) => setSearchValue(e.target.value)}
              placeholder={currentTypedText}
              enterButton={<SearchOutlined />}
              size="large"
              onSearch={(value) => {
                if (value.trim() !== "") {
                  scrollToTop();
                  navigate(
                    `/cua-hang?search=${encodeURIComponent(value.trim())}`
                  );
                }
              }}
            />
          </div>
        </div>

        {/* Bottom Bar (Desktop Nav) */}
        <div className={`${styles.bottomBar} ${styles.desktopOnly}`}>
          <div className={styles.headerContainer}>
            <div className={styles.navWrapper}>
              <nav className={styles.mainNav}>
                <a
                  className={`${styles.navLink} ${
                    location.pathname === "/" ? styles.activeNavLink : ""
                  }`}
                  onClick={() => {
                    scrollToTop();
                    navigate("/");
                  }}
                >
                  Trang chủ
                </a>

                <div className={styles.navLinkWithDropdown}>
                  <Dropdown
                    overlay={subMenuSanPham}
                    placement="bottom"
                    overlayClassName={styles.megaMenuDropdown}
                    trigger={["hover"]} // ✅ Chỉ hiện khi hover
                    getPopupContainer={(trigger) => trigger.parentElement} // ✅ Căn theo parent
                  >
                    <a
                      className={`${styles.navLink} ${
                        location.pathname.startsWith("/cua-hang")
                          ? styles.activeNavLink
                          : ""
                      }`}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate("/cua-hang");
                      }}
                    >
                      Sản phẩm <DownOutlined className={styles.dropdownIcon} />
                    </a>
                  </Dropdown>
                </div>

                <div className={styles.navLinkWithDropdown}>
                  {/* <Dropdown
                    overlay={
                      <Menu>
                        <Menu.Item>Khuyến mãi</Menu.Item>
                      </Menu>
                    }
                    placement="bottom"
                  >
                    <a
                      className={styles.navLink}
                      onClick={(e) => e.preventDefault()}
                    >
                      Tin tức & Sự kiện{" "}
                      <DownOutlined className={styles.dropdownIcon} />
                    </a>
                  </Dropdown> */}
                  <a
                    className={`${styles.navLink} ${
                      location.pathname.startsWith("/bai-viet-hay")
                        ? styles.activeNavLink
                        : ""
                    }`}
                    onClick={() => {
                      scrollToTop();
                      navigate("/bai-viet-hay");
                    }}
                  >
                    Tin tức & Sự kiện
                  </a>
                </div>

                <a
                  className={`${styles.navLink} ${
                    location.pathname.startsWith("/lien-he")
                      ? styles.activeNavLink
                      : ""
                  }`}
                  onClick={() => {
                    scrollToTop();
                    navigate("/lien-he");
                  }}
                >
                  Liên hệ
                </a>

                {/* 📞 Hotline với hiệu ứng đặc biệt */}
                <a href="tel:0989360306" className={styles.hotlineLink}>
                  <span className={styles.hotlineIcon}>📞</span>
                  <span className={styles.hotlineText}>0989.360.306</span>
                  <span className={styles.hotlinePulse}></span>
                </a>
              </nav>
            </div>
          </div>
        </div>

        {/* Mobile Drawer */}
        <Drawer
          title=""
          placement="left"
          onClose={onDrawerClose}
          open={drawerOpen}
          className={styles.mobileDrawer}
          closable={false}
        >
          <div className={styles.drawerHeader}>
            {isLoggedIn ? (
              <div className={styles.drawerUserInfo}>
                <Avatar src={user?.avatar} icon={<UserOutlined />} size={40} />
                <div className={styles.drawerUserInfoText}>
                  <span>Xin chào,</span>
                  <strong>{user?.hoTen || "Bạn"}</strong>
                </div>
              </div>
            ) : (
              <Space>
                <Button
                  className={styles.drawerAuthButton}
                  icon={<LoginOutlined />}
                  onClick={() => {
                    setOpenLogin(true);
                    setDrawerOpen(false);
                  }}
                >
                  Đăng nhập
                </Button>
                <Button
                  className={styles.drawerAuthButton}
                  icon={<UserAddOutlined />}
                  onClick={() => {
                    setOpenLogin(true);
                    setDrawerOpen(false);
                  }}
                >
                  Đăng ký
                </Button>
              </Space>
            )}
            <Button
              type="text"
              icon={<CloseOutlined />}
              onClick={onDrawerClose}
              className={styles.drawerCloseButton}
            />
          </div>
          <Menu
            mode="inline"
            items={mobileMenuItems}
            className={styles.drawerMenu}
            onClick={({ key }) => {
              if (key === "logout") {
                handleLogout();
                setDrawerOpen(false);
              } else if (key.startsWith("/")) {
                scrollToTop();
                navigate(key);
                setDrawerOpen(false);
              }
            }}
          />
          <div className={styles.drawerFooter}>
            <Button
              type="primary"
              icon={<PhoneOutlined />}
              className={styles.drawerHotlineButton}
              href="tel:0989360306"
            >
              Hotline: 0989.360.306
            </Button>
          </div>
        </Drawer>
      </Header>

      <LoginModal open={openLogin} onClose={onClose} />
    </>
  );
};

export default HeaderApp;
