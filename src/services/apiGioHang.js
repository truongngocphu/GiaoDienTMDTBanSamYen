import { apiFetchTongQuat } from "./apiTongQuat";
const BASE_URL = "/gio-hang";

export const themVaoGio = async (data, token) =>
  await apiFetchTongQuat(BASE_URL, { 
    method: "POST", 
    body: data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
   });

export const layGioHang = async (token) =>
  await apiFetchTongQuat(BASE_URL, { 
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
 });

export const capNhatSoLuong = async (data, token) =>
  await apiFetchTongQuat(BASE_URL, { 
        method: "PUT", 
        body: data,
        headers: {
        Authorization: `Bearer ${token}`,
        },
    });

export const xoaKhoiGio = async (id, token) =>
  await apiFetchTongQuat(`${BASE_URL}/${id}`, { 
        method: "DELETE",
        headers: {
        Authorization: `Bearer ${token}`,
        },
    });

export const xoaTatCa = async (token) =>
  await apiFetchTongQuat(BASE_URL, { 
    method: "DELETE",  
    headers: {
      Authorization: `Bearer ${token}`,
    },
});

export const apDungVoucher = async (data, token) =>
  await apiFetchTongQuat(`${BASE_URL}/apply-voucher`, {
    method: "POST",
    body: data,
    headers: {
      Authorization: `Bearer ${token}`,
    },
});

export const xoaVoucher = async (token) =>
  await apiFetchTongQuat(`/gio-hang/remove-voucher`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
    },
});
