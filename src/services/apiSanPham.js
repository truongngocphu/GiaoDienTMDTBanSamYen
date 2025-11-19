import { apiFetchTongQuat } from "./apiTongQuat"; 

const BASE_URL = "/san-pham"; // Endpoint API

/**
 * ✅ Lấy danh sách Sản Phẩm (có phân trang, tìm kiếm, lọc)
 * @param {object} params - Ví dụ: { page: 1, limit: 10, search: 'sâm' }
 */
export async function getAllSanPham(params = {}) {
  // Lọc ra các params rỗng
  const cleanParams = Object.fromEntries(
    Object.entries(params).filter(([_, v]) => v !== "" && v !== null)
  );
  
  const queryString = new URLSearchParams(cleanParams).toString();
  const endpoint = queryString ? `${BASE_URL}?${queryString}` : BASE_URL;
  return await apiFetchTongQuat(endpoint, { method: "GET" });
}

/**
 * ✅ Lấy chi tiết 1 Sản Phẩm
 * @param {string} id - ID
 */
export async function getSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, { method: "GET" });
}

/**
 * ✅ Tạo Sản Phẩm mới
 * @param {object} data - Dữ liệu
 */
export async function createSanPham(data) {
  return await apiFetchTongQuat(BASE_URL, {
    method: "POST",
    body: data,
  });
}

/**
 * ✅ Cập nhật Sản Phẩm
 * @param {string} id - ID
 * @param {object} data - Dữ liệu cập nhật
 */
export async function updateSanPhamById(id, data) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "PUT",
    body: data,
  });
}

/**
 * ✅ Xóa Sản Phẩm
 * @param {string} id - ID
 */
export async function deleteSanPhamById(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}`, {
    method: "DELETE",
  });
}

/**
 * ✅ Ẩn/Hiện Sản Phẩm
 * @param {string} id - ID
 */
export async function toggleHienThiSanPham(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}/toggle-hien-thi`, {
    method: "PUT",
  });
}
export async function toggleHienThiSanPhamKMHapDan(id) {
  return await apiFetchTongQuat(`${BASE_URL}/${id}/toggle-hien-thi-kmhapdan`, {
    method: "PUT",
  });
}

// --- Tải dữ liệu cho các Select (Form/Filter) ---
// (Bạn cần import các hàm API thật của mình vào đây)
import { getAllThuongHieu } from "./apiThuongHieu";
import { getAllDangSanPham } from "./apiDangSanPham";
import { getAllLoaiNoiBat } from "./apiLoaiNoiBat";
import { getAllLoaiSPCon } from "./apiLoaiSPCon";
import { getAllMaKhuyenMai } from "./apiMaKhuyenMai";
import { getAllCongDung } from "./apiCongDung";

/**
 * ✅ Lấy tất cả dữ liệu cần thiết cho Form (Select)
 */
export async function getProductFormData() {
  const params = { page: 1, limit: 1000 }; // Lấy tất cả
  try {
    const [
      thuongHieu,
      dangSP,
      loaiNoiBat,
      loaiSPCon,
      maKhuyenMai,
      congDungSP,
    ] = await Promise.all([
      getAllThuongHieu(params),
      getAllDangSanPham(params),
      getAllLoaiNoiBat(params),
      getAllLoaiSPCon(params),
      getAllMaKhuyenMai(params),
      getAllCongDung(params),
    ]);

    return {
      thuongHieu: thuongHieu.data,
      dangSP: dangSP.data,
      loaiNoiBat: loaiNoiBat.data,
      loaiSPCon: loaiSPCon.data,
      maKhuyenMai: maKhuyenMai.data,
      congDungSP: congDungSP.data,
    };
  } catch (error) {
    console.error("Lỗi khi tải dữ liệu form:", error);
    throw error;
  }
}



/**
 * ✅ Lấy danh sách loại con theo loại
 * GET /api/san-pham/loai/:idLoai
 * @param {string} idLoai - ID của loại sản phẩm
 */
export async function getLoaiConTheoLoai(idLoai) {
  try {
    const res = await apiFetchTongQuat(`${BASE_URL}/loai/${idLoai}`, {
      method: "GET",
    });
    return res;
  } catch (error) {
    console.error("Lỗi API getLoaiConTheoLoai:", error);
    throw error;
  }
}

/**
 * ✅ Lấy danh sách sản phẩm theo loại con
 * GET /api/san-pham/loai-con/:idLoaiCon
 * @param {string} idLoaiCon - ID của loại con
 */
export async function getSanPhamTheoLoaiCon(idLoaiCon) {
  try {
    const res = await apiFetchTongQuat(`${BASE_URL}/loai-con/${idLoaiCon}`, {
      method: "GET",
    });
    return res;
  } catch (error) {
    console.error("Lỗi API getSanPhamTheoLoaiCon:", error);
    throw error;
  }
}