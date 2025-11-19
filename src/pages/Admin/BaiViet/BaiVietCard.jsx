import React from "react";
import { Card, Avatar, Tag, Tooltip, Switch, Modal, message } from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  EyeInvisibleOutlined,
} from "@ant-design/icons";
import styles from "./BaiViet.module.css"; // Dùng chung file CSS
import { convertToSlug } from "../../../utils/scrollUtils";

// Hàm định dạng ngày
const formatDateTime = (dateString) => {
  const date = new Date(dateString);
  return date.toLocaleDateString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const BaiVietCard = ({ post, user, onEdit, onDelete, onToggleStatus }) => {
  // Chỉ admin mới thấy các nút điều khiển
  const isAdmin = user?.vaiTro === "admin";

  // Xác định ảnh bìa, dùng placeholder nếu không có
  const coverImage =
    post.anhBia || "https://placehold.co/600x400/EEE/31343C?text=Ảnh+Bìa";

  // Các nút actions
  const actions = [];

  // Nút Bật/Tắt (chỉ Admin)
  if (isAdmin) {
    actions.push(
      <Tooltip title={post.status ? "Tắt duyệt" : "Duyệt bài"}>
        <Switch
          checkedChildren={<EyeOutlined />}
          unCheckedChildren={<EyeInvisibleOutlined />}
          checked={post.status}
          onChange={() => onToggleStatus(post._id, post.status)}
        />
      </Tooltip>
    );
  }

  // Nút Sửa (Admin)
  actions.push(
    <Tooltip title="Sửa bài viết">
      <EditOutlined
        style={{ fontSize: 20, color: "green" }}
        key="edit"
        onClick={() => onEdit(post)}
      />
    </Tooltip>
  );
  //   if (isAdmin) {
  //   }

  // Nút Xóa (Admin)
  actions.push(
    <Tooltip title="Xóa bài viết">
      <DeleteOutlined
        disabled={isAdmin ? true : false}
        style={{
          fontSize: 20,
          color: "red",
        }}
        key="delete"
        className={styles.deleteIcon}
        onClick={() => {
          isAdmin
            ? onDelete(post._id)
            : message.error("Không có quyền xóa! Chỉ admin mới có thể xóa");
        }}
      />
    </Tooltip>
  );
  //   if (isAdmin) {
  //   }

  return (
    <Card
      className={styles.card}
      cover={
        <img alt={post.title} src={coverImage} className={styles.cardCover} />
      }
      actions={actions}
      hoverable
    >
      <div className={styles.cardContent}>
        <Tag color={post.status ? "green" : "red"} className={styles.statusTag}>
          {post.status ? "ĐÃ DUYỆT" : "CHỜ DUYỆT"}
        </Tag>

        <Tooltip title={post.title}>
          <h3 onClick={()=>{
            window.open(`/bai-viet-hay/${convertToSlug(post.title)}-${post.maBV}`,"_blank")
          }} className={styles.cardTitle}>{post.title}</h3>
        </Tooltip>

        <p className={styles.cardDescription}>{post.moTaNgan}</p>

        <div className={styles.tagsContainer}>
          {(post.tags || []).map((tag, index) => (
            <Tag key={index} color="blue">
              {tag}
            </Tag>
          ))}
        </div>

        <div className={styles.cardMeta}>
          <Avatar
            src={
              post.nguoiTao?.avatar ||
              "https://placehold.co/40x40/CCC/888?text=User"
            }
          />
          <div className={styles.metaInfo}>
            <span className={styles.creatorName}>
              {post.nguoiTao?.hoTen || "Người dùng"}
            </span>
            <span className={styles.postDate}>
              {formatDateTime(post.ngayDang)}
            </span>
          </div>
        </div>
      </div>
    </Card>
  );
};

export default BaiVietCard;
