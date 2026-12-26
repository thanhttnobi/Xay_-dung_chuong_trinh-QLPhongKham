using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DAL
{
    public class ThuocRepository : IThuocRepository
    {
        private IKetNoiCSDL _dbHelper;
        public ThuocRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public List<ThuocModel> LayDanhSach(string tenThuoc)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_thuoc_danh_sach",
                    "@ten_thuoc", tenThuoc);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<ThuocModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool Them(ThuocModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_thuoc_them",
                    "@ten_thuoc", model.ten_thuoc,
                    "@don_vi_tinh", model.don_vi_tinh,
                    "@don_gia", model.don_gia,
                    "@so_luong_ton", model.so_luong_ton,
                    "@cach_dung_mau", model.cach_dung_mau);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool Sua(ThuocModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_thuoc_sua",
                    "@ma_thuoc", model.ma_thuoc,
                    "@ten_thuoc", model.ten_thuoc,
                    "@don_vi_tinh", model.don_vi_tinh,
                    "@don_gia", model.don_gia,
                    "@so_luong_ton", model.so_luong_ton,
                    "@cach_dung_mau", model.cach_dung_mau);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool XuatThuocTheoDon(int maDonThuoc)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_thuoc_xuat_theo_don",
                    "@ma_don_thuoc", maDonThuoc);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        /*public bool Xoa(int maThuoc)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_thuoc_xoa", "@ma_thuoc", maThuoc);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }*/
    }
}