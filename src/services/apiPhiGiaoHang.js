import { apiFetchTongQuat } from "./apiTongQuat";

const BASE_URL = "/phi-giao-hang";

/**
 * ✅ Lấy danh sách phí giao hàng (có thể thêm lọc hoặc phân trang)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'Hà Nội', kichHoat: true }
 */
export async function getAllPhiGiaoHang(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "")
  );

  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;

  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 phí giao hàng
 * @param {string} id - ID của phí giao hàng
 */
export async function getPhiGiaoHangById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo mới phí giao hàng
 * @param {object} data - Dữ liệu phí giao hàng (name, mota, giaTri, dieuKienApDung, kichHoat)
 */
export async function createPhiGiaoHang(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật phí giao hàng
 * @param {string} id - ID của phí giao hàng
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updatePhiGiaoHangById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa phí giao hàng
 * @param {string} id - ID của phí giao hàng
 */
export async function deletePhiGiaoHangById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}
