import React, { useState, useEffect, useCallback } from "react";
import {
  Row,
  Col,
  Select,
  Button,
  Menu,
  Radio,
  Drawer,
  Pagination,
  Space,
  Empty, // 👈 Thêm
  Skeleton, // 👈 Thêm
  Card, // 👈 Thêm
  message,
} from "antd";
import { ClearOutlined, DownOutlined, FilterOutlined } from "@ant-design/icons";
import styles from "./ListSP.module.css";
import ProductCard from "../../components/ProductCard/ProductCard"; // 👈 Import Card
import { useLocation, useNavigate, useParams } from "react-router-dom";

// --- Import APIs ---
import { getAllSanPham } from "../../services/apiSanPham";
import { getAllLoaiSanPham } from "../../services/apiLoaiSanPham";
import { getAllThuongHieu } from "../../services/apiThuongHieu";
import { getAllDangSanPham } from "../../services/apiDangSanPham";
import { scrollToTop } from "../../utils/scrollUtils";
import { getLoaiNoiBatById } from "../../services/apiLoaiNoiBat";
import PageTitle from "../../components/PageTitle/PageTitle";

const { SubMenu } = Menu;
const { Option } = Select;

// --- State Filter ban đầu ---
const initialFilters = {
  sort: "default",
  category: null, // (sẽ là ID của LoaiSanPhamCon)
  brand: null, // (sẽ là ID của ThuongHieu)
  type: null, // (sẽ là ID của DangSanPham)
  price: null,
};

// --- Component Sidebar (Đã được làm động) ---
const SidebarContent = ({
  categoryData,
  brandData,
  typeData,
  filters,
  onCategorySelect,
  onFilterChange,
  onClearFilters,
}) => (
  <>
    <Button
      onClick={onClearFilters}
      icon={<ClearOutlined />}
      danger
      ghost
      className={styles.clearFilterButton}
    >
      Xóa tất cả bộ lọc
    </Button>
    {/* --- Widget 1: Danh mục sản phẩm (Động) --- */}
    <div className={styles.sidebarWidget}>
      <h3 className={styles.widgetTitle}>DANH MỤC SẢN PHẨM</h3>
      <Menu
        mode="inline"
        className={styles.categoryMenu}
        onSelect={onCategorySelect} // 👈 Gắn sự kiện
        selectedKeys={[filters.category]} // 👈 Đồng bộ state
      >
        {categoryData.map((parentCat) => (
          <SubMenu key={parentCat._id} title={parentCat.name}>
            {/* Lặp qua các loại con đã được populate */}
            {parentCat.loaiCon.map((childCat) => (
              <Menu.Item key={childCat._id}>{childCat.name}</Menu.Item>
            ))}
          </SubMenu>
        ))}
      </Menu>
    </div>

    {/* --- Widget 2: Lọc theo giá (Tĩnh) --- */}
    <div className={styles.sidebarWidget}>
      <h3 className={styles.widgetTitle}>CHỌN MỨC GIÁ</h3>
      <div className={styles.widgetContent}>
        <Radio.Group
          className={styles.filterGroup}
          value={filters.price}
          onChange={(e) => onFilterChange("price", e.target.value)}
        >
          <Radio value={null} className={styles.txtRadio}>
            Tất cả mức giá
          </Radio>
          <Radio value="0-500000" className={styles.txtRadio}>
            Dưới 500.000 VND
          </Radio>
          <Radio value="500000-1000000" className={styles.txtRadio}>
            500.000 - 1.000.000 VND
          </Radio>
          <Radio value="1000000-2000000" className={styles.txtRadio}>
            1.000.000 - 2.000.000 VND
          </Radio>
          <Radio value="2000000-3000000" className={styles.txtRadio}>
            2.000.000 - 3.000.000 VND
          </Radio>
          <Radio value="3000000-5000000" className={styles.txtRadio}>
            3.000.000 - 5.000.000 VND
          </Radio>
          <Radio value="5000000-10000000" className={styles.txtRadio}>
            5.000.000 - 10.000.000 VND
          </Radio>
          <Radio value="10000000-99999999" className={styles.txtRadio}>
            Trên 10.000.000 VND
          </Radio>
        </Radio.Group>
      </div>
    </div>

    {/* --- Widget 3: Lọc theo thương hiệu (Động) --- */}
    <div className={styles.sidebarWidget}>
      <h3 className={styles.widgetTitle}>THƯƠNG HIỆU</h3>
      <div className={styles.widgetContent}>
        <Radio.Group
          className={styles.filterGroup}
          value={filters.brand}
          onChange={(e) => onFilterChange("brand", e.target.value)}
        >
          {brandData.map((brand) => (
            <Radio
              key={brand._id}
              value={brand._id}
              className={styles.txtRadio}
            >
              {brand.name}
            </Radio>
          ))}
        </Radio.Group>
      </div>
    </div>

    {/* --- Widget 4: Dạng sản phẩm (Động) --- */}
    <div className={styles.sidebarWidget}>
      <h3 className={styles.widgetTitle}>DẠNG SẢN PHẨM</h3>
      <div className={styles.widgetContent}>
        <Radio.Group
          className={styles.filterGroup}
          value={filters.type}
          onChange={(e) => onFilterChange("type", e.target.value)}
        >
          {typeData.map((type) => (
            <Radio key={type._id} value={type._id} className={styles.txtRadio}>
              {type.name}
            </Radio>
          ))}
        </Radio.Group>
      </div>
    </div>
  </>
);

// --- Component Trang Chính ---
const ListSP = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12, // 👈 Yêu cầu 12 sản phẩm
    total: 0,
  });

  // --- State cho dữ liệu Sidebar ---
  const [categoryData, setCategoryData] = useState([]);
  const [brandData, setBrandData] = useState([]);
  const [typeData, setTypeData] = useState([]);
  const [dataLoaiNoiBat, setDataLoaiNoiBat] = useState(null);

  // --- State cho Filter & Mô tả ---
  const [filters, setFilters] = useState(initialFilters);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [parentCategory, setParentCategory] = useState(null); // Loại cha

  const location = useLocation(); // 👈 Dùng để lấy state từ trang chủ (nếu có)
  const { slugId } = useParams();
  const idLoaiNoiBat = slugId ? slugId.split("-").pop() : null;

  const queryParams = new URLSearchParams(location.search);
  const search = queryParams.get("search") || "";
  const navigator = useNavigate();

  // --- Tải dữ liệu cho Sidebar (chỉ 1 lần) ---
  const fetchSidebarData = useCallback(async () => {
    try {
      const promises = [
        getAllLoaiSanPham({ limit: 100 }),
        getAllThuongHieu({ limit: 100 }),
        getAllDangSanPham({ limit: 100 }),
      ];

      // 👇 Chỉ push khi có idLoaiNoiBat
      if (idLoaiNoiBat) {
        promises.push(getLoaiNoiBatById(idLoaiNoiBat));
      }

      const results = await Promise.all(promises);

      // Giải kết quả theo thứ tự
      const [catRes, brandRes, typeRes, loaiNoiBatRes] = results;

      if (catRes.success) setCategoryData(catRes.data);
      if (brandRes.success) setBrandData(brandRes.data);
      if (typeRes.success) setTypeData(typeRes.data);

      // 👇 Chỉ set nếu có API loại nổi bật
      if (idLoaiNoiBat && loaiNoiBatRes?.success) {
        setDataLoaiNoiBat(loaiNoiBatRes.data);
      }
    } catch (error) {
      message.error("Lỗi khi tải dữ liệu bộ lọc!");
    }
  }, []);

  useEffect(() => {
    fetchSidebarData();
  }, [fetchSidebarData]);

  // --- Tải dữ liệu Sản phẩm (mỗi khi filter/page đổi) ---
  const fetchProducts = useCallback(async () => {
    setLoading(true);

    // 1. Chuyển đổi state filter thành params API
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      loaiSanPhamCon: filters.category,
      thuongHieu: filters.brand,
      dangSP: filters.type,
      hienThi: true, // Chỉ lấy SP đang hiển thị
      loaiNoiBat: idLoaiNoiBat,
      search,
    };

    // 2. Xử lý sort
    if (filters.sort === "price-asc") {
      params.sortField = "giaBan";
      params.sortOrder = "ascend";
    } else if (filters.sort === "price-desc") {
      params.sortField = "giaBan";
      params.sortOrder = "descend";
    } else if (filters.sort === "latest") {
      params.sortField = "createdAt";
      params.sortOrder = "descend";
    }

    // 3. Xử lý giá
    if (filters.price) {
      const [min, max] = filters.price.split("-");
      params.giaBan_min = min;
      params.giaBan_max = max;
    }

    try {
      const res = await getAllSanPham(params);
      if (res.success) {
        setProducts(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: Number(res.currentPage),
        }));
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách sản phẩm!");
    } finally {
      setLoading(false);
    }
  }, [pagination.current, pagination.pageSize, filters, search]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // --- Handlers (Hàm xử lý sự kiện) ---

  // Khi nhấn vào 1 danh mục con
  const handleCategorySelect = ({ key }) => {
    let foundChild = null;
    let foundParent = null;

    // Tìm trong 'categoryData' (LoaiSanPham)
    for (const parent of categoryData) {
      // Tìm trong 'loaiSanPhamCon'
      foundChild = parent.loaiCon.find((child) => child._id === key);

      if (foundChild) {
        foundParent = parent; // 👈 Tìm thấy cha
        break;
      }
    }

    setFilters({ ...initialFilters, category: key });
    setPagination((prev) => ({ ...prev, current: 1 }));

    setSelectedCategory(foundChild); // 👈 Set Loại Con
    setParentCategory(foundParent); // 👈 Set Loại Cha

    setDrawerOpen(false);
    scrollToTop();
  };

  // Khi nhấn vào các bộ lọc (Thương hiệu, Dạng SP, Giá)
  const onFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPagination((prev) => ({ ...prev, current: 1 }));
    setDrawerOpen(false); // Đóng Drawer (nếu đang ở mobile)
    scrollToTop();
  };

  // Khi nhấn Sắp xếp (Dropdown)
  const handleSortChange = (value) => {
    setFilters((prev) => ({ ...prev, sort: value }));
    scrollToTop();
    // useEffect sẽ tự động gọi lại API
  };

  // Khi nhấn Phân trang
  const handlePageChange = (page, pageSize) => {
    setPagination((prev) => ({ ...prev, current: page, pageSize: pageSize }));
    scrollToTop();
  };

  const handleClearFilters = () => {
    setFilters(initialFilters);
    setSelectedCategory(null);
    setParentCategory(null);
    setPagination((prev) => ({ ...prev, current: 1 }));
    setDrawerOpen(false); // Đóng mobile drawer
    setDataLoaiNoiBat(null);
    navigator("/cua-hang");
    scrollToTop();
  };

  // --- Hàm Render (cho đẹp) ---

  // Hiển thị Khung xương khi loading
  const renderSkeletons = () => {
    return Array.from({ length: 8 }).map(
      (
        _,
        index // Hiển thị 8 khung
      ) => (
        <Col xs={12} md={8} lg={6} key={index}>
          <Card className={styles.productCardSkeleton}>
            <Skeleton.Image className={styles.skeletonImage} active />
            <Skeleton active paragraph={{ rows: 2 }} title={false} />
          </Card>
        </Col>
      )
    );
  };

  // Quyết định render Gì (Loading / Empty / Data)
  const renderContent = () => {
    if (loading) {
      return <Row gutter={[24, 24]}>{renderSkeletons()}</Row>;
    }
    if (products.length === 0) {
      return (
        <div className={styles.emptyWrapper}>
          <Empty description="Không có sản phẩm nào khớp với bộ lọc" />
        </div>
      );
    }
    return (
      <Row gutter={[24, 24]}>
        {products.map((product) => (
          <Col xs={12} md={8} lg={6} key={product._id}>
            <ProductCard product={product} />
          </Col>
        ))}
      </Row>
    );
  };

  // Tạo tiêu đề động
  let pageTitle = "Cửa hàng Sâm Cao Cấp chuẩn Hàn";

  if (dataLoaiNoiBat?.name) {
    pageTitle += ` | ${dataLoaiNoiBat.name.toUpperCase()}`;
  } else if (parentCategory?.name) {
    pageTitle += ` | ${parentCategory.name.toUpperCase()}`;
  } else if (selectedCategory?.name) {
    pageTitle += ` | ${selectedCategory.name.toUpperCase()}`;
  }

  return (
    <div className={styles.wrapper}>
      <PageTitle title={pageTitle} />

      {/* Container 1400px căn giữa */}
      <div className={styles.container}>
        {/* --- Breadcrumbs --- */}
        <div className={styles.breadcrumbs}>
          <a href="/">TRANG CHỦ</a> / <a href="/cua-hang">CỬA HÀNG</a>
          {dataLoaiNoiBat && (
            <>
              <span> / </span>
              <span>{dataLoaiNoiBat.name.toUpperCase()}</span>
            </>
          )}
          {/* 1. Hiển thị Loại Cha (nếu có) */}
          {parentCategory && (
            <>
              <span> / </span>
              <a href="#">{parentCategory.name.toUpperCase()}</a>
            </>
          )}
          {/* 2. Hiển thị Loại Con (nếu có) */}
          {selectedCategory && (
            <>
              <span> / </span>
              {/* Tên loại con (active) */}
              <span>{selectedCategory.name.toUpperCase()}</span>
            </>
          )}
        </div>

        {/* --- Nút Lọc (Chỉ hiện trên Mobile) --- */}
        <Button
          className={styles.mobileFilterButton}
          icon={<FilterOutlined />}
          onClick={() => setDrawerOpen(true)}
        >
          Bộ lọc sản phẩm
        </Button>

        {/* --- Layout chính --- */}
        <Row gutter={[32, 32]}>
          {/* --- CỘT 1: SIDEBAR (Ẩn trên Mobile) --- */}
          <Col lg={6} className={styles.desktopSidebar}>
            <SidebarContent
              categoryData={categoryData}
              brandData={brandData}
              typeData={typeData}
              filters={filters}
              onCategorySelect={handleCategorySelect}
              onFilterChange={onFilterChange}
              onClearFilters={handleClearFilters}
            />
          </Col>

          {/* --- CỘT 2: NỘI DUNG CHÍNH --- */}
          <Col xs={24} lg={18}>
            {/* Tiêu đề và Sắp xếp */}
            <div className={styles.topBar}>
              {/* Hiển thị tên danh mục nếu có */}
              {selectedCategory && (
                <h1 className={styles.pageTitle}>{selectedCategory.name}</h1>
              )}
              <Select
                className={styles.sortSelect}
                placeholder="Sắp xếp theo"
                size="large"
                value={filters.sort}
                onChange={handleSortChange} // 👈 Gắn sự kiện
                options={[
                  { value: "default", label: "Sắp xếp mặc định" },
                  { value: "latest", label: "Mới nhất" },
                  { value: "price-asc", label: "Giá: Thấp đến Cao" },
                  { value: "price-desc", label: "Giá: Cao đến Thấp" },
                ]}
              />
            </div>

            {/* Lưới sản phẩm (Động) */}
            {renderContent()}

            {/* Phân trang */}
            {!loading && products.length > 0 && (
              <div className={styles.paginationWrapper}>
                <Pagination
                  current={pagination.current}
                  pageSize={pagination.pageSize}
                  total={pagination.total}
                  onChange={handlePageChange}
                  showSizeChanger
                  showQuickJumper
                  locale={{ jump_to: "Nhảy đến trang", page: "" }}
                />
              </div>
            )}

            {/* Mô tả danh mục (Hiển thị khi chọn) */}
            {!loading && selectedCategory && (
              <div
                className={styles.descriptionBox}
                // Render HTML từ CKEditor
                dangerouslySetInnerHTML={{ __html: selectedCategory.mota }}
              />
            )}
          </Col>
        </Row>
      </div>

      {/* --- Drawer Lọc (Cho Mobile) --- */}
      <Drawer
        title="Bộ lọc sản phẩm"
        placement="left"
        onClose={() => setDrawerOpen(false)}
        open={drawerOpen}
      >
        <SidebarContent
          categoryData={categoryData}
          brandData={brandData}
          typeData={typeData}
          filters={filters}
          onCategorySelect={handleCategorySelect}
          onFilterChange={onFilterChange}
          onClearFilters={handleClearFilters}
        />
      </Drawer>
    </div>
  );
};

export default ListSP;
