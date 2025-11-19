/**
 * Cuộn mượt mà lên đầu trang
 */
export const scrollToTop = () => {
  // Kiểm tra 'window' để đảm bảo an toàn (ví dụ khi dùng SSR)
  if (typeof window !== "undefined") {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }
};

 export const convertToSlug = (text) => {
      if (!text || typeof text !== "string") return ""; // ✅ kiểm tra trước

    return text
      .toLowerCase()
      .normalize("NFD") // bỏ dấu tiếng Việt
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-") // thay khoảng trắng & ký tự đặc biệt bằng -
      .replace(/^-+|-+$/g, ""); // xóa dấu - ở đầu/cuối
  };

  export const formatCurrency = (amount) => {
  if (typeof amount !== "number" || isNaN(amount)) return "";
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    minimumFractionDigits: 0, // 👈 Không hiện số lẻ
    maximumFractionDigits: 0,
  }).format(amount);
};