using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DAL
{
    public class NguoiDungRepository : INguoiDungRepository
    {
        private IKetNoiCSDL _dbHelper;
        public NguoiDungRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public NguoiDungModel DangNhap(string taiKhoan, string matKhau)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_nguoi_dung_dang_nhap",
                    "@tai_khoan", taiKhoan,
                    "@mat_khau", matKhau);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<NguoiDungModel>().FirstOrDefault();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public List<NguoiDungModel> LayDanhSachBacSi()
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_nguoi_dung_lay_bac_si");
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<NguoiDungModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool GhiNhatKy(NhatKyModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_nhat_ky_them",
                    "@ma_nguoi_dung", model.ma_nguoi_dung,
                    "@hanh_dong", model.hanh_dong,
                    "@ten_bang", model.ten_bang,
                    "@ma_ban_ghi", model.ma_ban_ghi,
                    "@noi_dung", model.noi_dung);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        public List<NguoiDungModel> LayDanhSach()
        {
            string msgError = "";
            var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_nguoi_dung_danh_sach");
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return dt.ConvertTo<NguoiDungModel>().ToList();
        }

        public bool Them(NguoiDungModel model)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_nguoi_dung_them",
                "@tai_khoan", model.tai_khoan, "@mat_khau", model.mat_khau, "@ho_ten", model.ho_ten,
                "@vai_tro", model.vai_tro, "@so_dien_thoai", model.so_dien_thoai, "@email", model.email);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

        public bool Sua(NguoiDungModel model)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_nguoi_dung_sua",
                "@ma_nguoi_dung", model.ma_nguoi_dung, "@ho_ten", model.ho_ten, "@vai_tro", model.vai_tro,
                "@so_dien_thoai", model.so_dien_thoai, "@email", model.email, "@trang_thai", model.trang_thai);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

        public bool Xoa(int maNguoiDung)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_nguoi_dung_xoa", "@ma_nguoi_dung", maNguoiDung);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }
    }
}