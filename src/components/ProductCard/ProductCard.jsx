import React from "react";
import { Card, Badge, Rate, Button } from "antd";
import styles from "./ProductCard.module.css";
import { useNavigate } from "react-router-dom";
import {
  convertToSlug,
  formatCurrency,
  scrollToTop,
} from "../../utils/scrollUtils";

const ProductCard = ({ product }) => {
  const navigate = useNavigate();

  const renderPrice = (product) => {
    if (!product.giaBan || product.giaBan === 0) {
      return (
        <span className={`${styles.newPrice} ${styles.contactPrice}`}>
          Liên hệ
        </span>
      );
    }

    if (product.phanTramGiam > 0) {
      return (
        <>
          <span className={styles.newPrice}>
            {formatCurrency(
              product?.giaBan - (product?.giaBan * product.phanTramGiam) / 100
            )}
          </span>
          <span className={styles.oldPrice}>
            {formatCurrency(product.giaBan)}
          </span>
        </>
      );
    }

    return (
      <span className={styles.newPrice}>{formatCurrency(product.giaBan)}</span>
    );
  };

  const handleChiTiet = (item) => {
    const tenLoaiCon = convertToSlug(item?.loaiSanPhamCon?.name);
    const tenSP = convertToSlug(item?.name);
    navigate(
      `/${tenLoaiCon}-${item?.loaiSanPhamCon?.maLSPCon}/${tenSP}-${item?.maSP}`
    );
    scrollToTop();
  };

  return (
    <Badge.Ribbon
      text={`-${product.phanTramGiam}%`}
      color="#E73030"
      style={!product.phanTramGiam ? { display: "none" } : {}}
      className={styles.discountBadge}
    >
      <Card
        onClick={() => handleChiTiet(product)}
        className={styles.productCard}
        cover={
          <div className={styles.productImageWrapper}>
            <img
              alt={product.name}
              src={product.hinhAnh?.[0] || "/placeholder.png"}
              className={styles.productImage}
            />
          </div>
        }
      >
        <h3 className={styles.productName}>{product.name}</h3>

        <Rate disabled defaultValue={5} className={styles.rating} />

        <div className={styles.priceBox}>{renderPrice(product)}</div>

        <Button type="primary" className={styles.chonMuaButton}>
          CHỌN MUA
        </Button>
      </Card>
    </Badge.Ribbon>
  );
};

export default ProductCard;
