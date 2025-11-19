import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Input,
  Select,
  Space,
  Button,
  Avatar,
  Tag,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  InputNumber,
  Switch,
  Upload,
  Tabs,
  Pagination, // 👈 Thêm Pagination
  Spin, // 👈 Thêm Spin
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  SearchOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
  UploadOutlined,
  InboxOutlined,
  VideoCameraAddOutlined,
  FileImageOutlined,
  ClearOutlined,
  ShopOutlined,
  ThunderboltOutlined, // 👈 Icon cho Thương hiệu
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";
import {
  CKEditor,
  ClassicEditor,
} from "../../../components/CKEditor/EditorCustom";
import styles from "./SanPham.module.css"; // 👈 CSS sẽ thay đổi nhiều
// --- API ---
import {
  getAllSanPham,
  createSanPham,
  updateSanPhamById,
  deleteSanPhamById,
  toggleHienThiSanPham,
  getProductFormData,
  toggleHienThiSanPhamKMHapDan,
} from "../../../services/apiSanPham";
import { uploadSliderImgs, uploadVideo } from "../../../services/uploadAPI";
import { generateContent } from "../../../services/apiAI";
import { convertToSlug, scrollToTop } from "../../../utils/scrollUtils";

const { Option } = Select;
const { TextArea } = Input;
const { TabPane } = Tabs;

// (Các hàm helper: formatCurrency, currencyFormatter, currencyParser giữ nguyên)
const formatCurrency = (amount) => {
  if (typeof amount !== "number" || isNaN(amount)) return "";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(amount);
};
const currencyFormatter = (value) =>
  `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
const currencyParser = (value) => value.replace(/,/g, "");

const initialFilters = {
  search: "",
  thuongHieu: "",
  dangSP: "",
  loaiSPCon: "",
  hienThi: "",
  giaBan_min: null,
  giaBan_max: null,
};

const SanPham = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 12, // 👈 Hiển thị 12 card mỗi trang (lưới 4x3)
    total: 0,
  });
  const [filters, setFilters] = useState(initialFilters);
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });

  const [searchValue, setSearchValue] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [modalLoading, setModalLoading] = useState(false);
  const [form] = Form.useForm();

  const [selectOptions, setSelectOptions] = useState({
    thuongHieu: [],
    dangSP: [],
    loaiNoiBat: [],
    loaiSPCon: [],
    maKhuyenMai: [],
    congDungSP: [],
  });

  // (States cho Uploads & CKEditor giữ nguyên)
  const [fileList, setFileList] = useState([]);
  const [videoFile, setVideoFile] = useState([]);
  const [moTaNgan, setMoTaNgan] = useState("");
  const [moTaChiTiet, setMoTaChiTiet] = useState("");
  const [editorImages, setEditorImages] = useState([]);
  const uploadingRef = useRef(false);

  // Trong component SanPham, thêm các states sau:
  const [aiPrompt, setAiPrompt] = useState("");
  const [loadingAI, setLoadingAI] = useState(false);
  const [aiPreview, setAiPreview] = useState("");

  // ============================
  // 🧹 Clean HTML Content
  // ============================
  const cleanHTMLContent = (html) => {
    let cleaned = html;
    cleaned = cleaned.replace(/```html\n?/gi, "");
    cleaned = cleaned.replace(/```\n?/g, "");
    cleaned = cleaned.replace(/<\/?html[^>]*>/gi, "");
    cleaned = cleaned.replace(/<head[^>]*>[\s\S]*?<\/head>/gi, "");
    cleaned = cleaned.replace(/<\/?body[^>]*>/gi, "");
    cleaned = cleaned.replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "");
    cleaned = cleaned.replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "");
    cleaned = cleaned.trim();
    return cleaned;
  };

  // ============================
  // 🤖 AI Content Generation
  // ============================
  const handleAIGenerate = async () => {
    if (!aiPrompt.trim()) {
      return message.error("Vui lòng nhập yêu cầu cho AI!");
    }

    try {
      setLoadingAI(true);

      const formValues = form.getFieldsValue();
      const productName = formValues.name || "";
      const productPrice = formValues.giaBan || "";

      const contextPrompt = `
Sản phẩm: ${productName}
Giá: ${formatCurrency(productPrice)}

Yêu cầu: ${aiPrompt}

QUAN TRỌNG: Chỉ trả về nội dung HTML đơn giản, KHÔNG bao gồm:
- Thẻ <html>, <head>, <body>
- Thẻ <style> hoặc CSS
- Thẻ <script>
- Markdown code blocks (\`\`\`html)

Chỉ trả về các thẻ HTML content như: <h2>, <h3>, <p>, <ul>, <li>, <strong>, <em>

Ví dụ format đúng:
<h2>Giới thiệu sản phẩm</h2>
<p>Nội dung giới thiệu...</p>
<h3>Đặc điểm nổi bật</h3>
<ul>
  <li>Tính năng 1</li>
  <li>Tính năng 2</li>
</ul>`;

      const res = await generateContent({ prompt: contextPrompt });

      if (res?.success) {
        let content = res.content;
        content = cleanHTMLContent(content);
        setAiPreview(content);
        message.success("✨ Nội dung đã được tạo! Xem trước và áp dụng.");
      } else {
        message.error("AI không thể tạo nội dung!");
      }
    } catch (error) {
      console.error("AI Error:", error);
      message.error("Lỗi khi tạo nội dung!");
    } finally {
      setLoadingAI(false);
    }
  };

  // ============================
  // ✅ Apply AI Content
  // ============================
  const handleApplyAI = () => {
    setMoTaChiTiet(aiPreview);
    setAiPreview("");
    setAiPrompt("");
    message.success("✅ Đã áp dụng nội dung vào mô tả chi tiết!");
  };

  // --- LOGIC CKEDITOR (Giữ nguyên) ---
  class MyUploadAdapter {
    constructor(loader, setEditorImages) {
      this.loader = loader;
      this.setEditorImages = setEditorImages;
    }
    upload() {
      return this.loader.file.then(
        (file) =>
          new Promise(async (resolve, reject) => {
            uploadingRef.current = true;
            try {
              const uploadRes = await uploadSliderImgs([file]);
              if (uploadRes.data && uploadRes.data.length > 0) {
                const imageUrl = uploadRes.data[0].url;
                this.setEditorImages((prev) => [...prev, imageUrl]);
                resolve({ default: imageUrl });
              } else {
                reject("Upload failed");
              }
            } catch (error) {
              message.error("Không thể upload ảnh vào editor");
              reject(error);
            } finally {
              uploadingRef.current = false;
            }
          })
      );
    }
    abort() {
      uploadingRef.current = false;
    }
  }

  function MyCustomUploadAdapterPlugin(editor) {
    editor.plugins.get("FileRepository").createUploadAdapter = (loader) => {
      return new MyUploadAdapter(loader, setEditorImages);
    };
  }
  // --- HẾT LOGIC CKEDITOR ---

  // --- Fetch Data (Giữ nguyên) ---
  const fetchData = useCallback(async (params) => {
    setLoading(true);
    try {
      const res = await getAllSanPham(params);
      if (res.success) {
        setData(res.data);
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
  }, []);

  // --- Fetch dữ liệu cho Select (Giữ nguyên) ---
  useEffect(() => {
    const fetchOptions = async () => {
      try {
        const options = await getProductFormData();
         setSelectOptions({
        thuongHieu: Array.isArray(options?.thuongHieu) ? options.thuongHieu : [],
        dangSP: Array.isArray(options?.dangSP) ? options.dangSP : [],
        loaiNoiBat: Array.isArray(options?.loaiNoiBat) ? options.loaiNoiBat : [],
        loaiSPCon: Array.isArray(options?.loaiSPCon) ? options.loaiSPCon : [],
        maKhuyenMai: Array.isArray(options?.maKhuyenMai) ? options.maKhuyenMai : [],
        congDungSP: Array.isArray(options?.congDungSP) ? options.congDungSP : [],
      });
      } catch (error) {
        message.error("Lỗi khi tải dữ liệu phân loại!");
      }
    };
    fetchOptions();
  }, []);

  const debouncedSetFilter = useCallback(
    debounce((value) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 500),
    []
  );

  useEffect(() => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      ...filters,
      sortField: sorter.field,
      sortOrder: sorter.order,
    };
    fetchData(params);
  }, [pagination.current, pagination.pageSize, filters, sorter, fetchData]);

  useEffect(() => {
    debouncedSetFilter(searchValue);
    return () => {
      debouncedSetFilter.cancel();
    };
  }, [searchValue, debouncedSetFilter]);

  // --- Handlers (Giữ nguyên) ---

  // Xử lý khi nhấn Phân trang
  const handlePageChange = (page, pageSize) => {
    setPagination((prev) => ({ ...prev, current: page, pageSize: pageSize }));
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value === undefined ? "" : value,
    }));
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleResetAllFilters = () => {
    debouncedSetFilter.cancel();
    setSearchValue("");
    setFilters(initialFilters);
    setPagination((prev) => ({ ...prev, current: 1 }));
  };

  const handleAddNew = () => {
    setEditingRecord(null);
    form.resetFields();
    form.setFieldsValue({ hienThi: true });
    setFileList([]);
    setVideoFile([]);
    setMoTaNgan("");
    setMoTaChiTiet("");
    setEditorImages([]);
    setIsModalOpen(true);
    setAiPrompt("");
    setAiPreview("");
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    const formData = {
      ...record,
      thuongHieu: record.thuongHieu?._id,
      dangSP: record.dangSP?._id,
      loaiNoiBat: record.loaiNoiBat?._id,
      loaiSanPhamCon: record.loaiSanPhamCon?._id,
      maKhuyenMai: record.maKhuyenMai?.map((item) => item._id) || [],
      congDungSP: record.congDungSP?.map((item) => item._id) || [],
    };
    form.setFieldsValue(formData);
    const imageList = (record.hinhAnh || []).map((url, index) => ({
      uid: `${-index}`,
      name: `image-${index}.png`,
      status: "done",
      url: url,
    }));
    setFileList(imageList);
    if (record.videoReview) {
      setVideoFile([
        {
          uid: "-1",
          name: "Video đã tải lên",
          status: "done",
          url: record.videoReview,
        },
      ]);
    } else {
      setVideoFile([]);
    }
    setMoTaNgan(record.moTaNgan || "");
    setMoTaChiTiet(record.moTaChiTiet || "");
    setEditorImages([]);
    setIsModalOpen(true);
    setAiPrompt("");
    setAiPreview("");
  };

  const handleDelete = async (id) => {
    try {
      await deleteSanPhamById(id);
      message.success("Đã xóa sản phẩm");
      fetchData({ page: 1, limit: pagination.pageSize, ...filters, ...sorter });
    } catch (error) {
      message.error("Xóa thất bại!");
    }
  };

  const handleToggleHienThi = async (record) => {
    try {
      await toggleHienThiSanPham(record._id);
      message.success(`Đã ${record.hienThi ? "ẩn" : "hiện"} sản phẩm`);
      fetchData({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Cập nhật thất bại!");
    }
  };

  // (Handler Modal Submit giữ nguyên)
  const handleModalSubmit = async () => {
    if (uploadingRef.current) {
      message.warning("Vui lòng đợi ảnh trong mô tả upload xong!");
      return;
    }
    setModalLoading(true);
    try {
      const values = await form.validateFields();
      values.moTaNgan = moTaNgan;
      values.moTaChiTiet = moTaChiTiet;
      const oldImageUrls = fileList
        .filter((f) => f.url && !f.originFileObj)
        .map((f) => f.url);
      const newImageFiles = fileList
        .filter((f) => f.originFileObj)
        .map((f) => f.originFileObj);
      let uploadedImageUrls = [];
      if (newImageFiles.length > 0) {
        const res = await uploadSliderImgs(newImageFiles);
        uploadedImageUrls = res.data.map((item) => item.url);
      }
      values.hinhAnh = [...oldImageUrls, ...uploadedImageUrls];
      let videoUrl = "";
      const newVideoFile = videoFile[0]?.originFileObj;
      if (newVideoFile) {
        const res = await uploadVideo(newVideoFile);
        videoUrl = res.data.url;
      } else {
        videoUrl = videoFile[0]?.url || "";
      }
      values.videoReview = videoUrl;

      if (editingRecord) {
        await updateSanPhamById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        await createSanPham(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      setFileList([]);
      setVideoFile([]);
      setMoTaNgan("");
      setMoTaChiTiet("");
      setEditorImages([]);
      fetchData({ page: 1, limit: pagination.pageSize, ...filters, ...sorter });
    } catch (error) {
      message.error(`Thao tác thất bại: ${error.message}`);
    } finally {
      setModalLoading(false);
    }
  };

  // (Handlers Upload giữ nguyên)
  const handleUploadChange = ({ fileList: newFileList }) => {
    setFileList(newFileList);
  };
  const handleUploadRemove = (file) => {};
  const handleVideoChange = ({ fileList: newFileList }) => {
    setVideoFile(newFileList.slice(-1));
  };

  const handleToggleKMHapDan = async (record) => {
    try {
      await toggleHienThiSanPhamKMHapDan(record._id);
      message.success(
        `Đã ${record.khuyenMaiHapDan ? "tắt" : "bật"} Khuyến Mãi Hấp Dẫn`
      );
      // Gọi lại API để cập nhật giao diện
      fetchData({
        page: pagination.current,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Cập nhật thất bại!");
    }
  };

   const handleChiTiet = (item) => {
      const tenLoaiCon = convertToSlug(item?.loaiSanPhamCon?.name);
      const tenSP = convertToSlug(item?.name);
     
       window.open(`/${tenLoaiCon}-${item?.loaiSanPhamCon?.maLSPCon}/${tenSP}-${item?.maSP}`,'_blank')
   
      scrollToTop();
    };

  // --- Render Component ---
  return (
    <div className={styles.crudPage}>
      <Card bordered={false}>
        {/* Header */}
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Sản Phẩm</h1>
          </Col>
          <Col>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              size="large"
              onClick={handleAddNew}
              className={styles.addButton}
            >
              Thêm mới
            </Button>
          </Col>
        </Row>

        {/* Filter Controls (Giữ nguyên) */}
        <div className={styles.filterControls}>
          <Row gutter={[16, 16]}>
            {/* Hàng 1 */}
            <Col xs={24} sm={12} lg={12}>
              <Input.Search
                placeholder="Tìm theo tên, mã SP..."
                allowClear
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onSearch={(value) => {
                  debouncedSetFilter.cancel();
                  handleFilterChange("search", value);
                }}
                size="large"
                className={styles.filterInput}
              />
            </Col>
            <Col xs={12} sm={6} lg={4}>
              <Select
                placeholder="Trạng thái"
                allowClear
                value={filters.hienThi || undefined}
                onChange={(value) => handleFilterChange("hienThi", value)}
                style={{ width: "100%" }}
                size="large"
                className={styles.filterInput}
              >
                <Option value="true">Đang hiển thị</Option>
                <Option value="false">Không hiển thị</Option>
              </Select>
            </Col>

            <Col xs={24} sm={12} lg={8}>
              <Space.Compact style={{ width: "100%" }}>
                <InputNumber
                  placeholder="Giá từ"
                  min={0}
                  size="large"
                  value={filters.giaBan_min}
                  style={{ width: "50%" }}
                  formatter={currencyFormatter}
                  parser={currencyParser}
                  onChange={(value) => handleFilterChange("giaBan_min", value)}
                  className={styles.filterInput}
                />
                <InputNumber
                  placeholder="Giá đến"
                  min={0}
                  size="large"
                  value={filters.giaBan_max}
                  style={{ width: "50%" }}
                  formatter={currencyFormatter}
                  parser={currencyParser}
                  onChange={(value) => handleFilterChange("giaBan_max", value)}
                  className={styles.filterInput}
                />
              </Space.Compact>
            </Col>

            {/* Hàng 2 */}
            <Col xs={12} sm={8} lg={8}>
              <Select
                placeholder="Thương hiệu"
                allowClear
                value={filters.thuongHieu || undefined}
                loading={!selectOptions.thuongHieu.length}
                onChange={(value) => handleFilterChange("thuongHieu", value)}
                style={{ width: "100%" }}
                size="large"
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                className={styles.filterInput}
              >
                {(selectOptions.thuongHieu || []).map((item) => (
                  <Option key={item._id} value={item._id}>
                    {item.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} sm={8} lg={8}>
              <Select
                placeholder="Dạng sản phẩm"
                allowClear
                value={filters.dangSP || undefined}
                loading={!selectOptions.dangSP.length}
                onChange={(value) => handleFilterChange("dangSP", value)}
                style={{ width: "100%" }}
                size="large"
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                className={styles.filterInput}
              >
                {selectOptions.dangSP.map((item) => (
                  <Option key={item._id} value={item._id}>
                    {item.name}
                  </Option>
                ))}
              </Select>
            </Col>
            <Col xs={12} sm={8} lg={8}>
              <Select
                placeholder="Loại sản phẩm con"
                allowClear
                value={filters.loaiSPCon || undefined}
                loading={!selectOptions.loaiSPCon.length}
                onChange={(value) =>
                  handleFilterChange("loaiSanPhamCon", value)
                }
                style={{ width: "100%" }}
                size="large"
                showSearch
                filterOption={(input, option) =>
                  (option?.children ?? "")
                    .toLowerCase()
                    .includes(input.toLowerCase())
                }
                className={styles.filterInput}
              >
                {selectOptions.loaiSPCon.map((item) => (
                  <Option key={item._id} value={item._id}>
                    {item.name}
                  </Option>
                ))}
              </Select>
            </Col>
            {/* <Col xs={24} sm={8} lg={4}>
              <Button
                size="large"
                onClick={handleResetAllFilters}
                style={{ width: "100%" }}
                danger
                icon={<ClearOutlined />}
              >
                Xóa bộ lọc
              </Button>
            </Col> */}
          </Row>
        </div>

        {/* --- CẬP NHẬT: Thay thế <Table> bằng Lưới <Card> --- */}
        <Spin spinning={loading}>
          <Row gutter={[24, 24]} className={styles.productGrid}>
            {data.map((product) => (
              // 4 cột trên desktop, 2 trên tablet, 1 trên mobile
              <Col xs={24} sm={12} lg={8} xl={6} key={product._id}>
                <Card
                  className={styles.productCard}
                  cover={
                    <div className={styles.cardImageWrapper}>
                      <img
                        alt={product.name}
                        src={product.hinhAnh?.[0] || "/placeholder.png"} // Ảnh đầu tiên
                      />
                      <Tag
                        color={product.hienThi ? "success" : "default"}
                        className={styles.statusTag}
                      >
                        {product.hienThi ? "Đang hiển thị" : "Không hiển thị"}
                      </Tag>
                      {product.phanTramGiam > 0 && (
                        <Tag color="red" className={styles.discountTag}>
                          -{product.phanTramGiam}%
                        </Tag>
                      )}
                      {product.khuyenMaiHapDan && (
                        <Tag
                          icon={<ThunderboltOutlined />}
                          color="orange"
                          className={styles.promoTag}
                        >
                          Hấp dẫn
                        </Tag>
                      )}
                    </div>
                  }
                  actions={[
                    <Tooltip title="Xem & Chỉnh sửa">
                      <EditOutlined
                        key="edit"
                        className={styles.iconsize}
                        onClick={() => handleEdit(product)}
                      />
                    </Tooltip>,
                    <Tooltip
                      title={
                        product.khuyenMaiHapDan
                          ? "Tắt Khuyến Mãi Hấp Dẫn"
                          : "Bật Khuyến Mãi Hấp Dẫn"
                      }
                    >
                      <Popconfirm
                        title={`Bạn muốn ${
                          product.khuyenMaiHapDan ? "tắt" : "bật"
                        } Khuyến Mãi Hấp Dẫn?`}
                        onConfirm={() => handleToggleKMHapDan(product)}
                        okText="Đồng ý"
                        cancelText="Hủy"
                      >
                        <ThunderboltOutlined
                          key="promo"
                          className={
                            product.khuyenMaiHapDan
                              ? styles.promoButtonActive
                              : styles.promoButton
                          }
                        />
                      </Popconfirm>
                    </Tooltip>,
                    <Tooltip title={product.hienThi ? "Ẩn" : "Hiện"}>
                      <Popconfirm
                        title={`Bạn muốn ${
                          product.hienThi ? "ẩn" : "hiện"
                        } sản phẩm này?`}
                        onConfirm={() => handleToggleHienThi(product)}
                        okText="Đồng ý"
                        cancelText="Hủy"
                      >
                        {product.hienThi ? (
                          <EyeOutlined
                            className={`
                                ${styles.iconsize} 
                                ${product.hienThi ? styles.xanh : ""}
                            `}
                            key="hide"
                          />
                        ) : (
                          <EyeInvisibleOutlined
                            className={styles.iconsize}
                            key="show"
                          />
                        )}
                      </Popconfirm>
                    </Tooltip>,
                    <Tooltip title="Xóa">
                      <Popconfirm
                        title="Xóa vĩnh viễn sản phẩm này?"
                        onConfirm={() => handleDelete(product._id)}
                        okText="Xóa"
                        cancelText="Hủy"
                      >
                        <DeleteOutlined
                          className={styles.iconsize}
                          key="delete"
                          style={{ color: "red" }}
                        />
                      </Popconfirm>
                    </Tooltip>,
                  ]}
                >
                  <Card.Meta
                    title={
                      <Tooltip title={product.name}>
                        <span onClick={()=>handleChiTiet(product)} className={styles.nametxt}>{product.name}</span>
                      </Tooltip>
                    }
                    description={
                      <div className={styles.cardDescription}>
                        <div className={styles.priceRow}>
                          {product.phanTramGiam > 0 ? (
                            <>
                              <span className={styles.newPrice}>
                                {formatCurrency(
                                  product?.giaBan -
                                    (product?.giaBan * product.phanTramGiam) /
                                      100
                                )}
                              </span>

                              <span className={styles.oldPrice}>
                                {formatCurrency(product.giaBan)}
                              </span>
                            </>
                          ) : (
                            <>
                              <span className={styles.newPrice}>
                                {formatCurrency(product.giaBan)}
                              </span>
                            </>
                          )}
                        </div>
                        <div className={styles.infoRow}>
                          <Tag icon={<ShopOutlined />}>
                            {product.thuongHieu?.name || "N/A"}
                          </Tag>
                          <span>
                            Tồn: <b>{product.soLuongTon}</b>
                          </span>
                          <span>
                            Đã bán: <b>{product.soLuongBan}</b>
                          </span>
                        </div>
                        <span className={styles.productMaSP}>
                          Mã sản phẩm: {product.maSP}
                        </span>
                        <br />
                        <span className={styles.txtHapDan}>
                          {product.khuyenMaiHapDan
                            ? "Đã hiển thị trên danh sách khuyến mãi hấp dẫn"
                            : ""}
                        </span>
                      </div>
                    }
                  />
                </Card>
              </Col>
            ))}
          </Row>
        </Spin>

        {/* --- CẬP NHẬT: Thêm Phân trang bên ngoài --- */}
        <div className={styles.paginationWrapper}>
          <Pagination
            current={pagination.current}
            pageSize={pagination.pageSize}
            total={pagination.total}
            onChange={handlePageChange}
            showSizeChanger
            showQuickJumper
            locale={{
              jump_to: "Nhảy đến số trang ",
              page: "",
            }}
          />
        </div>
      </Card>

      {/* --- Modal (Giữ nguyên) --- */}
      <Modal
        title={editingRecord ? "Cập nhật Sản Phẩm" : "Thêm mới Sản Phẩm"}
        open={isModalOpen}
        maskClosable={false}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={800}
        confirmLoading={modalLoading}
        destroyOnClose
      >
        <Form form={form} layout="vertical" name="sanPhamForm">
          <Tabs defaultActiveKey="1">
            {/* Tab 1: Thông tin cơ bản */}
            <TabPane tab="Thông tin cơ bản" key="1">
              <Row gutter={16}>
                <Col span={20}>
                  <Form.Item
                    name="name"
                    label="Tên sản phẩm"
                    rules={[{ required: true }]}
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={4}>
                  <Form.Item
                    name="hienThi"
                    label="Trạng thái"
                    valuePropName="checked"
                  >
                    <Switch
                      checkedChildren="Hiển thị"
                      unCheckedChildren="Không hiển thị"
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="giaBan"
                    label="Giá bán (VND)"
                    rules={[{ required: true }]}
                  >
                    <InputNumber
                      min={0}
                      style={{ width: "100%" }}
                      formatter={currencyFormatter}
                      parser={currencyParser}
                      addonAfter="VND"
                    />
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="phanTramGiam" label="Giảm giá (%)" required>
                    <InputNumber
                      min={0}
                      max={100}
                      style={{ width: "100%" }}
                      addonAfter="%"
                    />
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={8}>
                  <Form.Item
                    name="soLuongTon"
                    label="Số lượng tồn kho"
                    required
                  >
                    <InputNumber min={0} style={{ width: "100%" }} />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="kichThuoc"
                    label="Kích thước (VD: Hộp 30 gói)"
                    required
                  >
                    <Input />
                  </Form.Item>
                </Col>
                <Col span={8}>
                  <Form.Item
                    name="trongLuong"
                    label="Trọng lượng (VD: 240g)"
                    required
                  >
                    <Input />
                  </Form.Item>
                </Col>
              </Row>
            </TabPane>

            {/* Tab 2: Phân loại */}
            <TabPane tab="Phân loại" key="2">
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item name="thuongHieu" label="Thương hiệu" required>
                    <Select
                      placeholder="Chọn thương hiệu"
                      allowClear
                      loading={!selectOptions.thuongHieu.length}
                    >
                      {selectOptions.thuongHieu.map((item) => (
                        <Option key={item._id} value={item._id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item name="dangSP" label="Dạng sản phẩm" required>
                    <Select
                      placeholder="Chọn dạng SP"
                      allowClear
                      loading={!selectOptions.dangSP.length}
                    >
                      {(selectOptions.dangSP||[]).map((item) => (
                        <Option key={item._id} value={item._id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={12}>
                  <Form.Item
                    name="loaiSanPhamCon"
                    label="Loại sản phẩm con"
                    required
                  >
                    {/* <Select
                      placeholder="Chọn loại con"
                      allowClear
                      loading={!selectOptions.loaiSPCon.length}
                    >
                      {selectOptions.loaiSPCon.map((item) => (
                        <Option key={item._id} value={item._id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select> */}
                    <Select
                      placeholder="Chọn loại con"
                      allowClear
                      value={filters.loaiSPCon || undefined}
                      loading={!selectOptions.loaiSPCon.length}
                      //   onChange={(value) =>
                      //     handleFilterChange("loaiSanPhamCon", value)
                      //   }
                      style={{ width: "100%" }}
                      showSearch
                      filterOption={(input, option) =>
                        (option?.children ?? "")
                          .toLowerCase()
                          .includes(input.toLowerCase())
                      }
                      className={styles.filterInput}
                    >
                      {(selectOptions.loaiSPCon||[]).map((item) => (
                        <Option key={item._id} value={item._id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
                <Col span={12}>
                  <Form.Item
                    name="loaiNoiBat"
                    label="Loại nổi bật (hiển thị trang chủ)"
                    required
                  >
                    <Select
                      placeholder="Chọn loại nổi bật"
                      allowClear
                      loading={!selectOptions.loaiNoiBat.length}
                    >
                      {(selectOptions.loaiNoiBat||[]).map((item) => (
                        <Option key={item._id} value={item._id}>
                          {item.name}
                        </Option>
                      ))}
                    </Select>
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="congDungSP" label="Công dụng (Tags)" required>
                <Select
                  mode="multiple"
                  allowClear
                  placeholder="Chọn công dụng"
                  loading={!selectOptions.congDungSP.length}
                >
                  {(selectOptions.congDungSP||[]).map((item) => (
                    <Option key={item._id} value={item._id}>
                      {item.name}
                    </Option>
                  ))}
                </Select>
              </Form.Item>
              {/* <Form.Item name="maKhuyenMai" label="Mã khuyến mãi áp dụng">
                <Select
                  mode="multiple"
                  allowClear
                  placeholder="Chọn mã KM"
                  loading={!selectOptions.maKhuyenMai.length}
                >
                  {selectOptions.maKhuyenMai.map((item) => (
                    <Option key={item._id} value={item._id}>
                      {item.tenma} - {item.mota}
                    </Option>
                  ))}
                </Select>
              </Form.Item> */}
            </TabPane>

            {/* Tab 3: Hình ảnh & Video */}
            <TabPane tab="Hình ảnh" key="3">
              <Form.Item name="hinhAnh" label="Ảnh Slider Sản Phẩm" required>
                <Upload.Dragger
                  name="files"
                  listType="picture-card"
                  fileList={fileList}
                  multiple={true}
                  onChange={handleUploadChange}
                  onRemove={handleUploadRemove}
                  beforeUpload={() => false}
                  accept="image/*"
                  maxCount={9}
                >
                  <p className="ant-upload-drag-icon">
                    <InboxOutlined />
                  </p>
                  <p className="ant-upload-text">
                    Kéo thả hoặc nhấn để tải lên (Hỗ trợ nhiều ảnh tối đa 9 ảnh)
                  </p>
                </Upload.Dragger>
              </Form.Item>
              {/* <Form.Item
                name="videoReview"
                label="Video Review (Tối đa 1 video)"
              >
                <Upload
                  listType="text"
                  fileList={videoFile}
                  onChange={handleVideoChange}
                  beforeUpload={() => false}
                  accept="video/*"
                  maxCount={1}
                >
                  <Button icon={<VideoCameraAddOutlined />}>
                    Tải lên Video (mp4, mov...)
                  </Button>
                </Upload>
              </Form.Item> */}
            </TabPane>

            {/* Tab 4: Nội dung */}
            {/*  <TabPane tab="Nội dung chi tiết" key="4">
               <Form.Item label="Mô tả ngắn (Hiện chưa biết hiển thị ở chỗ nào, nên có thể bỏ trống ô này)">
                <CKEditor
                  editor={ClassicEditor}
                  config={{ extraPlugins: [MyCustomUploadAdapterPlugin] }}
                  data={moTaNgan}
                  onChange={(event, editor) => setMoTaNgan(editor.getData())}
                />
              </Form.Item> 
              <Form.Item label="Mô tả chi tiết">
                <CKEditor
                  editor={ClassicEditor}
                  config={{ extraPlugins: [MyCustomUploadAdapterPlugin] }}
                  data={moTaChiTiet}
                  onChange={(event, editor) => setMoTaChiTiet(editor.getData())}
                />
              </Form.Item>
            </TabPane>*/}
            <TabPane tab="Nội dung chi tiết" key="4">
              {/* AI Section */}
              {/* <div className={styles.aiSectionProduct}>
                <div className={styles.aiSectionTitle}>
                  🤖 AI Hỗ trợ viết mô tả sản phẩm
                </div>

                <TextArea
                  rows={4}
                  placeholder={`Ví dụ: 
- Viết mô tả chi tiết về công dụng của sản phẩm
- Tạo nội dung giới thiệu đặc điểm nổi bật, thành phần, cách dùng
- Viết bài review chuyên nghiệp về sản phẩm này`}
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className={styles.aiPromptInput}
                />

                <Space style={{ marginTop: 12 }}>
                  <Button
                    type="primary"
                    loading={loadingAI}
                    onClick={handleAIGenerate}
                    size="large"
                    style={{
                      background:
                        "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                      border: "none",
                    }}
                  >
                    {loadingAI ? "Đang tạo..." : "✨ Tạo nội dung"}
                  </Button>

                  {aiPreview && (
                    <>
                      <Button
                        type="default"
                        onClick={handleApplyAI}
                        size="large"
                        style={{
                          background: "#52c41a",
                          color: "#fff",
                          border: "none",
                        }}
                      >
                        ✓ Áp dụng vào mô tả
                      </Button>
                      <Button
                        type="text"
                        onClick={() => {
                          setAiPreview("");
                          setAiPrompt("");
                        }}
                        danger
                      >
                        Hủy
                      </Button>
                    </>
                  )}
                </Space>

                {aiPreview && (
                  <div className={styles.aiPreviewBox}>
                    <div className={styles.aiPreviewHeader}>
                      📄 Xem trước nội dung AI tạo:
                    </div>
                    <div
                      className={styles.aiPreviewContent}
                      dangerouslySetInnerHTML={{ __html: aiPreview }}
                    />
                  </div>
                )}
              </div>
              <br /> */}
              <Form.Item label="Mô tả chi tiết" required>
                <CKEditor
                  editor={ClassicEditor}
                  config={{
                    extraPlugins: [MyCustomUploadAdapterPlugin],
                    toolbar: [
                      "heading",
                      "|",
                      "bold",
                      "italic",
                      "link",
                      "bulletedList",
                      "numberedList",
                      "|",
                      "imageUpload",
                      "blockQuote",
                      "insertTable",
                      "|",
                      "undo",
                      "redo",
                    ],
                  }}
                  data={moTaChiTiet}
                  onChange={(event, editor) => setMoTaChiTiet(editor.getData())}
                />
              </Form.Item>
            </TabPane>

            {/* Tab 5: SEO */}
            <TabPane tab="SEO" key="5">
              <Form.Item name="metaTitle" label="Meta Title">
                <Input />
              </Form.Item>
              <Form.Item name="metaKeyword" label="Meta Keyword">
                <Input />
              </Form.Item>
              <Form.Item name="metaDescription" label="Meta Description">
                <TextArea rows={3} />
              </Form.Item>
            </TabPane>
          </Tabs>
        </Form>
      </Modal>
    </div>
  );
};

export default SanPham;
