using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DAL
{
    public class BenhNhanRepository : IBenhNhanRepository
    {
        private IKetNoiCSDL _dbHelper;
        public BenhNhanRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public List<BenhNhanModel> LayDanhSach(string tuKhoa)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_benh_nhan_danh_sach",
                    "@tu_khoa", tuKhoa);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<BenhNhanModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public BenhNhanModel LayTheoId(int maBenhNhan)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_benh_nhan_lay_theo_id",
                    "@ma_benh_nhan", maBenhNhan);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<BenhNhanModel>().FirstOrDefault();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool Them(BenhNhanModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_benh_nhan_them",
                    "@ho_ten", model.ho_ten,
                    "@ngay_sinh", model.ngay_sinh,
                    "@gioi_tinh", model.gioi_tinh,
                    "@so_dien_thoai", model.so_dien_thoai,
                    "@dia_chi", model.dia_chi,
                    "@tien_su_benh", model.tien_su_benh,
                    "@di_ung", model.di_ung);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool Sua(BenhNhanModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_benh_nhan_sua",
                    "@ma_benh_nhan", model.ma_benh_nhan,
                    "@ho_ten", model.ho_ten,
                    "@ngay_sinh", model.ngay_sinh,
                    "@gioi_tinh", model.gioi_tinh,
                    "@so_dien_thoai", model.so_dien_thoai,
                    "@dia_chi", model.dia_chi,
                    "@tien_su_benh", model.tien_su_benh,
                    "@di_ung", model.di_ung);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        /*public bool Xoa(int maBenhNhan)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_benh_nhan_xoa", "@ma_benh_nhan", maBenhNhan);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }*/
    }
}