import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Table,
  Input,
  Space,
  Button,
  Avatar,
  Tooltip,
  Modal,
  Form,
  Popconfirm,
  message,
  Card,
  Row,
  Col,
  Upload,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  PlusOutlined,
  LoadingOutlined,
  FileImageOutlined,
} from "@ant-design/icons";
import { debounce } from "lodash";
import dayjs from "dayjs";

import styles from "./LoaiSPCon.module.css";
import {
  getAllLoaiSPCon,
  createLoaiSPCon,
  updateLoaiSPConById,
  deleteLoaiSPConById,
} from "../../../services/apiLoaiSPCon";
import { uploadImg, uploadSliderImgs } from "../../../services/uploadAPI";
import {
  CKEditor,
  ClassicEditor,
} from "../../../components/CKEditor/EditorCustom";

// const { TextArea } = Input; // 👈 Đã bỏ

const LoaiSPCon = () => {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0,
  });
  const [filters, setFilters] = useState({ search: "" });
  const [sorter, setSorter] = useState({
    field: "createdAt",
    order: "descend",
  });
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRecord, setEditingRecord] = useState(null);
  const [form] = Form.useForm();

  const [uploading, setUploading] = useState(false);
  const [imageUrl, setImageUrl] = useState(null);

  const [moTa, setMoTa] = useState("");
  const [editorImages, setEditorImages] = useState([]);
  const uploadingRef = useRef(false);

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
      const res = await getAllLoaiSPCon(params);
      if (res.success) {
        setData(res.data);
        setPagination((prev) => ({
          ...prev,
          total: res.total,
          current: Number(res.currentPage),
        }));
      }
    } catch (error) {
      message.error("Lỗi khi tải danh sách!");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const params = {
      page: pagination.current,
      limit: pagination.pageSize,
      search: filters.search,
      sortField: sorter.field,
      sortOrder: sorter.order,
    };
    fetchData(params);
  }, [pagination.current, pagination.pageSize, filters, sorter, fetchData]);

  const debouncedSearch = useCallback(
    debounce((value) => {
      setFilters((prev) => ({ ...prev, search: value }));
      setPagination((prev) => ({ ...prev, current: 1 }));
    }, 500),
    []
  );

  // --- Handlers ---
  const handleTableChange = (pagination, filters, sorter) => {
    setPagination({
      current: pagination.current,
      pageSize: pagination.pageSize,
      total: pagination.total,
    });
    if (sorter.field) {
      setSorter({ field: sorter.field, order: sorter.order });
    }
  };

  const handleAddNew = () => {
    setEditingRecord(null);
    form.resetFields();
    setImageUrl(null);
    setMoTa("");
    setEditorImages([]);
    setIsModalOpen(true);
  };

  const handleEdit = (record) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setImageUrl(record.image);
    setMoTa(record.mota || "");
    setEditorImages([]);
    setIsModalOpen(true);
  };

  const handleDelete = async (id) => {
    try {
      await deleteLoaiSPConById(id);
      message.success("Đã xóa Loại sản phẩm con");
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Xóa thất bại!");
    }
  };

  // --- Handler cho Modal Submit ---
  const handleModalSubmit = async () => {
    if (uploadingRef.current) {
      message.warning("Vui lòng đợi ảnh trong mô tả upload xong!");
      return;
    }

    try {
      const values = await form.validateFields();
      values.image = imageUrl;
      values.mota = moTa; // 👈 Gán nội dung từ CKEditor

      if (editingRecord) {
        // Cập nhật
        await updateLoaiSPConById(editingRecord._id, values);
        message.success("Cập nhật thành công");
      } else {
        // Tạo mới
        await createLoaiSPCon(values);
        message.success("Tạo mới thành công");
      }
      setIsModalOpen(false);
      setImageUrl(null);
      setMoTa("");
      fetchData({
        page: 1,
        limit: pagination.pageSize,
        ...filters,
        ...sorter,
      });
    } catch (error) {
      message.error("Thao tác thất bại!");
    }
  };

  // --- Handler cho Upload Ảnh ---
  const handleUploadChange = (info) => {
    if (info.file.status === "uploading") {
      setUploading(true);
      return;
    }
    if (info.file.status === "done" || info.file.status === "error") {
      setUploading(false);
    }
  };

  const customUploadRequest = async ({ file, onSuccess, onError }) => {
    setUploading(true);
    try {
      const res = await uploadImg(file);
      const url = res.data.url;

      setImageUrl(url);
      form.setFieldsValue({ image: url });

      onSuccess(res.data);
      message.success(`${file.name} tải lên thành công.`);
    } catch (error) {
      onError(error);
      message.error(`${file.name} tải lên thất bại.`);
    } finally {
      setUploading(false);
    }
  };

  // --- Columns Definition for Table ---
  const columns = [
    {
      title: "Loại Sản Phẩm Con",
      dataIndex: "name",
      key: "name",
      render: (text, record) => (
        <div className={styles.itemInfo}>
          <Avatar
            src={record.image}
            icon={<FileImageOutlined />}
            size={40}
            shape="square"
          />
          <div className={styles.itemInfoText}>
            <span className={styles.itemName}>{record.name}</span>
          </div>
        </div>
      ),
    },
    // {
    //   title: "Mô tả",
    //   dataIndex: "mota",
    //   key: "mota",
    //   width: 200,
    //   // --- CẬP NHẬT: Render HTML ---
    //   render: (text) => (
    //     <div
    //       className={styles.descriptionCell}
    //       dangerouslySetInnerHTML={{ __html: text || "" }}
    //     />
    //   ),
    //   // --- KẾT THÚC CẬP NHẬT ---
    // },
    {
      title: "Ngày tạo",
      dataIndex: "createdAt",
      key: "createdAt",
      sorter: true,
      render: (date) => dayjs(date).format("DD/MM/YYYY"),
    },
    {
      title: "Hành động",
      key: "action",
      align: "center",
      render: (_, record) => (
        <Space size="middle">
          <Tooltip title="Chỉnh sửa">
            <Button
              type="text"
              icon={<EditOutlined />}
              onClick={() => handleEdit(record)}
              className={styles.actionButton}
            />
          </Tooltip>
          <Tooltip title="Xóa">
            <Popconfirm
              title="Bạn chắc chắn muốn xóa mục này?"
              onConfirm={() => handleDelete(record._id)}
              okText="Xóa"
              cancelText="Hủy"
            >
              <Button
                type="text"
                icon={<DeleteOutlined />}
                danger
                className={styles.actionButton}
              />
            </Popconfirm>
          </Tooltip>
        </Space>
      ),
    },
  ];

  return (
    <div className={styles.crudPage}>
      <Card bordered={false}>
        <Row
          justify="space-between"
          align="middle"
          className={styles.pageHeader}
        >
          <Col>
            <h1 className={styles.pageTitle}>Quản lý Loại Sản Phẩm Con</h1>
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

        <Row gutter={[16, 16]} className={styles.filterControls}>
          <Col xs={24} sm={12} lg={8}>
            <Input.Search
              placeholder="Tìm theo tên, mô tả..."
              allowClear
              onSearch={(value) => debouncedSearch(value)}
              onChange={(e) => debouncedSearch(e.target.value)}
              size="large"
            />
          </Col>
        </Row>

        <Table
          columns={columns}
          dataSource={data}
          rowKey="_id"
          loading={loading}
          pagination={pagination}
          onChange={handleTableChange}
          scroll={{ x: 700 }}
          className={styles.crudTable}
        />
      </Card>

      {/* Modal cho Thêm mới / Cập nhật */}
      <Modal
        maskClosable={false}
        title={editingRecord ? "Cập nhật Loại SP Con" : "Thêm mới Loại SP Con"}
        open={isModalOpen}
        onOk={handleModalSubmit}
        onCancel={() => setIsModalOpen(false)}
        okText={editingRecord ? "Cập nhật" : "Tạo mới"}
        cancelText="Hủy"
        width={800} // 👈 Tăng chiều rộng cho CKEditor
        destroyOnClose
      >
        <Form form={form} layout="vertical" name="loaiSPConForm">
          <Form.Item
            name="name"
            label="Tên Loại Sản Phẩm Con"
            rules={[{ required: true, message: "Vui lòng nhập tên!" }]}
          >
            <Input />
          </Form.Item>

          <Form.Item name="image" label="Ảnh Logo/Icon">
            <Upload
              name="avatar"
              listType="picture-card"
              className={styles.avatarUploader}
              showUploadList={false}
              customRequest={customUploadRequest}
              onChange={handleUploadChange}
              maxCount={1}
            >
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt="preview"
                  className={styles.imgPreview}
                />
              ) : (
                <div>
                  {uploading ? <LoadingOutlined /> : <PlusOutlined />}
                  <div style={{ marginTop: 8 }}>Tải lên</div>
                </div>
              )}
            </Upload>
            <Input type="hidden" />
          </Form.Item>

          {/* --- CẬP NHẬT: Thay TextArea bằng CKEditor --- */}
          <Form.Item
            name="mota" // 👈 Giữ name để form.setFieldsValue hoạt động
            label="Mô tả"
          >
            <CKEditor
              editor={ClassicEditor}
              config={{ extraPlugins: [MyCustomUploadAdapterPlugin] }}
              data={moTa} // 👈 Dùng state
              onChange={(event, editor) => setMoTa(editor.getData())} // 👈 Cập nhật state
            />
          </Form.Item>
          {/* --- KẾT THÚC CẬP NHẬT --- */}
        </Form>
      </Modal>
    </div>
  );
};

export default LoaiSPCon;
