import { apiFetchTongQuat } from "./apiTongQuat";

const BASE_URL = "/danh-gia"; // ✅ Endpoint API đánh giá

/**
 * ✅ Thêm đánh giá sản phẩm
 * POST /api/danh-gia
 * @param {object} data - { sanPham, nguoiDanhGia, sao, binhLuan }
 */
export async function createDanhGia(data) {
  try {
    const res = await apiFetchTongQuat(BASE_URL, {
      method: "POST",
      body: data,
    });
    return res;
  } catch (error) {
    console.error("❌ Lỗi API createDanhGia:", error);
    throw error;
  }
}

/**
 * ✅ Lấy danh sách đánh giá theo sản phẩm
 * GET /api/danh-gia/san-pham/:idSP
 * @param {string} idSP - ID sản phẩm
 */
export async function getDanhGiaTheoSanPham(idSP) {
  try {
    const res = await apiFetchTongQuat(`${BASE_URL}/san-pham/${idSP}`, {
      method: "GET",
    });
    return res;
  } catch (error) {
    console.error("❌ Lỗi API getDanhGiaTheoSanPham:", error);
    throw error;
  }
}

/**
 * ✅ Lấy điểm trung bình sao
 * GET /api/danh-gia/trung-binh/:idSP
 * @param {string} idSP - ID sản phẩm
 */
export async function getTrungBinhSao(idSP) {
  try {
    const res = await apiFetchTongQuat(`${BASE_URL}/trung-binh/${idSP}`, {
      method: "GET",
    });
    return res;
  } catch (error) {
    console.error("❌ Lỗi API getTrungBinhSao:", error);
    throw error;
  }
}

/**
 * ✅ Xóa đánh giá
 * DELETE /api/danh-gia/:id
 * @param {string} id - ID đánh giá
 */
export async function deleteDanhGia(id) {
  try {
    const res = await apiFetchTongQuat(`${BASE_URL}/${id}`, {
      method: "DELETE",
    });
    return res;
  } catch (error) {
    console.error("❌ Lỗi API deleteDanhGia:", error);
    throw error;
  }
}
