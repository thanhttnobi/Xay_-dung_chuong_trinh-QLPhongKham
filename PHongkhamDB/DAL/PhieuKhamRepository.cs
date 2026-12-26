using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using Newtonsoft.Json;
using System;
using System.Linq;

namespace DAL
{
    public class PhieuKhamRepository : IPhieuKhamRepository
    {
        private IKetNoiCSDL _dbHelper;
        public PhieuKhamRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public bool ThemPhieuKhamVaKeDon(PhieuKhamModel model)
        {
            string msgError = "";
            try
            {
                string jsonThuoc = model.list_json_thuoc != null ? JsonConvert.SerializeObject(model.list_json_thuoc) : null;

                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_phieu_kham_them",
                    "@ma_lich_hen", model.ma_lich_hen,
                    "@ma_benh_nhan", model.ma_benh_nhan,
                    "@ma_bac_si", model.ma_bac_si,
                    "@trieu_chung", model.trieu_chung,
                    "@ket_qua_can_lam_sang", model.ket_qua_can_lam_sang,
                    "@chan_doan", model.chan_doan,
                    "@loi_dan", model.loi_dan,
                    "@tien_kham", model.tien_kham,
                    "@list_json_thuoc", jsonThuoc);

                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public PhieuKhamModel LayDonThuocDeIn(int maPhieuKham)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_phieu_kham_in_don_thuoc",
                    "@ma_phieu_kham", maPhieuKham);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<PhieuKhamModel>().FirstOrDefault();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public List<PhieuKhamModel> LayDanhSach(int? maBenhNhan)
        {
            string msgError = "";
            var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_phieu_kham_danh_sach", "@ma_benh_nhan", maBenhNhan);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return dt.ConvertTo<PhieuKhamModel>().ToList();
        }

        public bool Sua(PhieuKhamModel model)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_phieu_kham_sua",
                "@ma_phieu_kham", model.ma_phieu_kham,
                "@trieu_chung", model.trieu_chung,
                "@ket_qua_can_lam_sang", model.ket_qua_can_lam_sang,
                "@chan_doan", model.chan_doan,
                "@loi_dan", model.loi_dan);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

        /*public bool Xoa(int maPhieuKham)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_phieu_kham_xoa", "@ma_phieu_kham", maPhieuKham);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }*/
    }
}