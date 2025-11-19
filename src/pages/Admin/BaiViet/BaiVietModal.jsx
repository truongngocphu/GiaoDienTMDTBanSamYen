// =======================
//  BaiVietModal.jsx – Modern Drawer Design
// =======================

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Drawer,
  Form,
  Input,
  Button,
  Select,
  Upload,
  message,
  Spin,
  Space,
  Divider,
} from "antd";
import { PictureOutlined, CloseOutlined } from "@ant-design/icons";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import ClassicEditor from "@ckeditor/ckeditor5-build-classic";

import styles from "./BaiViet.module.css";
import { uploadImg, uploadSliderImgs } from "../../../services/uploadAPI";
import { capNhatBaiViet, themMoiBaiViet } from "../../../services/apiBaiViet";
import { getAllTheLoaiBaiViet } from "../../../services/apiTheLoaiBaiViet";
import { generateContent } from "../../../services/apiAI";

const { Option } = Select;
const { TextArea } = Input;

const BaiVietModal = ({ open, post, onClose, onSuccess, token }) => {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [anhBiaUrl, setAnhBiaUrl] = useState(null);
  const [dataLoaiBV, setDataLoaiBV] = useState([]);
  const [moTa, setMoTa] = useState("");
  const [prompt, setPrompt] = useState("");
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
  const handleGeminiGenerate = async () => {
    if (!prompt.trim()) {
      return message.error("Vui lòng nhập yêu cầu cho AI!");
    }

    try {
      setLoadingAI(true);

      const formValues = form.getFieldsValue();
      const postTitle = formValues.title || "";

      const enhancedPrompt = `${
        postTitle ? `Bài viết: ${postTitle}\n\n` : ""
      }${prompt}

QUAN TRỌNG: Chỉ trả về nội dung HTML đơn giản, KHÔNG bao gồm:
- Thẻ <html>, <head>, <body>
- Thẻ <style> hoặc CSS
- Thẻ <script>
- Markdown code blocks (\`\`\`html)

Chỉ trả về các thẻ HTML content như: <h1>, <h2>, <p>, <ul>, <li>, <strong>, <em>, <img>, <a>

Ví dụ format đúng:
<h1>Tiêu đề</h1>
<p>Nội dung giới thiệu...</p>
<h2>Tính năng</h2>
<ul>
  <li>Tính năng 1</li>
  <li>Tính năng 2</li>
</ul>`;

      const res = await generateContent({ prompt: enhancedPrompt });

      if (res?.success) {
        let content = res.content;
        content = cleanHTMLContent(content);
        setAiPreview(content);
        message.success("✨ Nội dung đã được tạo! Kiểm tra và áp dụng.");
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
    setMoTa(aiPreview);
    form.setFieldsValue({ noiDungChinh: aiPreview });
    setAiPreview("");
    setPrompt("");
    message.success("✅ Đã áp dụng nội dung vào bài viết!");
  };

  // ============================
  // 📤 Custom Upload Adapter cho CKEditor
  // ============================
  const uploadingRef = useRef(false);
  class MyUploadAdapter {
    constructor(loader) {
      this.loader = loader;
      //    this.setEditorImages = setEditorImages;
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
                //  this.setEditorImages((prev) => [...prev, imageUrl]);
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
      return new MyUploadAdapter(loader);
    };
  }

  // ============================
  // 📋 Fetch Categories
  // ============================
  const fetchData = useCallback(async () => {
    try {
      const res = await getAllTheLoaiBaiViet({ page: 1, limit: 99999 });
      if (res.success) setDataLoaiBV(res.data);
    } catch (err) {
      message.error("Lỗi tải thể loại!");
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ============================
  // 🔄 Initialize Form Data
  // ============================
  useEffect(() => {
    if (open) {
      if (post) {
        form.setFieldsValue({
          title: post.title,
          tags: post.tags || [],
          moTaNgan: post.moTaNgan,
          theLoai: post.theLoai?._id,
          noiDungChinh: post.noiDungChinh,
        });
        setAnhBiaUrl(post.anhBia);
        setMoTa(post.noiDungChinh);
      } else {
        form.resetFields();
        setAnhBiaUrl(null);
        setMoTa("");
        setPrompt("");
        setAiPreview("");
      }
    }
  }, [open, post, form]);

  // ============================
  // 🖼️ Upload Cover Image
  // ============================
  const handleUploadAnhBia = async ({ file, onSuccess, onError }) => {
    try {
      setLoading(true);
      const res = await uploadImg(file);

      if (res?.data?.url || res?.data?.location) {
        const url = res.data.url || res.data.location;
        setAnhBiaUrl(url);
        onSuccess(url);
        message.success("Upload ảnh bìa thành công!");
      } else {
        onError("API lỗi");
      }
    } catch (err) {
      onError(err);
      message.error("Upload ảnh bìa thất bại!");
    } finally {
      setLoading(false);
    }
  };

  // ============================
  // 💾 Submit Form
  // ============================
  const handleSubmit = async (values) => {
    try {
      setLoading(true);

      const payload = {
        ...values,
        anhBia: anhBiaUrl,
        noiDungChinh: moTa,
      };

      let res;
      if (post) {
        res = await capNhatBaiViet(post._id, payload, token);
        message.success("✅ Cập nhật thành công!");
      } else {
        res = await themMoiBaiViet(payload, token);
        message.success("✅ Thêm bài viết thành công!");
      }

      if (res.success) {
        onSuccess();
      }
    } catch (err) {
      message.error("Lỗi xử lý!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Drawer
      title={
        <div className={styles.drawerHeader}>
          <span className={styles.drawerTitle}>
            {post ? "✏️ Cập nhật bài viết" : "✨ Tạo bài viết mới"}
          </span>
        </div>
      }
      placement="right"
      width="50%"
      onClose={onClose}
      open={open}
      maskClosable={false}
      closable={!loading}
      closeIcon={<CloseOutlined />}
      className={styles.drawerContainer}
      footer={
        <div className={styles.drawerFooter}>
          <Button
            onClick={onClose}
            disabled={loading}
            size="large"
            className={styles.cancelBtn}
          >
            Hủy bỏ
          </Button>
          <Button
            type="primary"
            onClick={() => form.submit()}
            loading={loading}
            size="large"
            className={styles.submitBtn}
          >
            {post ? "💾 Lưu thay đổi" : "🚀 Đăng bài"}
          </Button>
        </div>
      }
    >
      <Spin spinning={loading} tip="Đang xử lý...">
        <div className={styles.drawerContent}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            className={styles.drawerForm}
          >
            {/* Tiêu đề */}
            <Form.Item
              name="title"
              label="Tiêu đề bài viết"
              rules={[{ required: true, message: "Vui lòng nhập tiêu đề!" }]}
            >
              <Input
                placeholder="Nhập tiêu đề hấp dẫn..."
                size="large"
                showCount
                maxLength={200}
              />
            </Form.Item>

            {/* Thể loại và Tags */}
            <div className={styles.formRow}>
              <Form.Item
                name="theLoai"
                label="Thể loại"
                className={styles.formCol}
                rules={[{ required: true, message: "Vui lòng chọn thể loại!" }]}
              >
                <Select placeholder="Chọn thể loại" size="large" allowClear>
                  {dataLoaiBV.map((i) => (
                    <Option key={i._id} value={i._id}>
                      {i.ten}
                    </Option>
                  ))}
                </Select>
              </Form.Item>

              <Form.Item
                name="tags"
                label="Tags (gõ Tags rồi ấn enter để thêm)"
                className={styles.formCol}
                rules={[{ required: true, message: "Vui lòng thêm tags!" }]}
              >
                <Select
                  mode="tags"
                  placeholder="Nhập tag và Enter"
                  size="large"
                />
              </Form.Item>
            </div>

            {/* Mô tả ngắn */}
            <Form.Item
              name="moTaNgan"
              label="Mô tả ngắn"
              rules={[{ required: true, message: "Vui lòng nhập mô tả!" }]}
            >
              <TextArea
                rows={3}
                placeholder="Viết mô tả ngắn gọn, thu hút người đọc..."
                showCount
                maxLength={500}
              />
            </Form.Item>

            {/* Ảnh bìa */}
            <Form.Item
              label="Ảnh bìa"
              required
              rules={[{ required: true, message: "Vui lòng tải ảnh bìa!" }]}
            >
              <div className={styles.anhBiaUploader}>
                <Upload
                  listType="picture-card"
                  showUploadList={false}
                  customRequest={handleUploadAnhBia}
                  className={styles.uploadArea}
                >
                  {anhBiaUrl ? (
                    <img src={anhBiaUrl} alt="Ảnh bìa" />
                  ) : (
                    <div className={styles.uploadPlaceholder}>
                      <PictureOutlined />
                      <div>Tải ảnh bìa lên</div>
                      {/* <div style={{ fontSize: 12, color: "#999" }}>
                        (Khuyến nghị: 1200x630px)
                      </div> */}
                    </div>
                  )}
                </Upload>
              </div>
            </Form.Item>

            <Divider />

            {/* AI Section */}
            {/* <div className={styles.aiSection}>
              <div className={styles.aiSectionTitle}>AI Hỗ trợ soạn thảo</div>
              <TextArea
                rows={3}
                className={styles.aiPromptInput}
                placeholder="Ví dụ: Viết bài giới thiệu về sản phẩm XYZ với giọng văn chuyên nghiệp, thân thiện..."
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
              />
              <Space style={{ marginTop: 12, width: "100%" }}>
                <Button
                  type="primary"
                  loading={loadingAI}
                  onClick={handleGeminiGenerate}
                  className={styles.aiGenerateBtn}
                  size="large"
                  style={{ flex: 1 }}
                >
                  {loadingAI ? "Đang tạo nội dung..." : "✨ Tạo nội dung"}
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
                      ✓ Áp dụng
                    </Button>
                    <Button
                      type="text"
                      onClick={() => {
                        setAiPreview("");
                        setPrompt("");
                      }}
                      danger
                      size="large"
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
                    dangerouslySetInnerHTML={{ __html: aiPreview }}
                    className={styles.aiPreviewContent}
                  />
                </div>
              )}
            </div> */}

            {/* CKEditor */}
            <Form.Item
              label="Nội dung chính"
              rules={[{ required: true, message: "Vui lòng nhập nội dung!" }]}
            >
              <div className={styles.editorContainer}>
                <CKEditor
                  editor={ClassicEditor}
                  config={{ extraPlugins: [MyCustomUploadAdapterPlugin] }}
                  data={moTa} // 👈 Dùng state
                  onChange={(event, editor) => setMoTa(editor.getData())} // 👈 Cập nhật state
                />
              </div>
            </Form.Item>
          </Form>
        </div>
      </Spin>
    </Drawer>
  );
};

export default BaiVietModal;
