using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DAL
{
    public class LichHenRepository : ILichHenRepository
    {
        private IKetNoiCSDL _dbHelper;
        public LichHenRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public bool DatLich(LichHenModel model)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_lich_hen_them",
                    "@ma_benh_nhan", model.ma_benh_nhan,
                    "@ma_bac_si", model.ma_bac_si,
                    "@thoi_gian_hen", model.thoi_gian_hen,
                    "@ly_do_kham", model.ly_do_kham);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public List<LichHenModel> LayDanhSach(int? maBacSi, int? maBenhNhan)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_lich_hen_danh_sach",
                    "@ma_bac_si", maBacSi,
                    "@ma_benh_nhan", maBenhNhan);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<LichHenModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public LichHenModel DuyetVaNhacLich(int maLichHen)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_lich_hen_duyet_nhac_lich",
                    "@ma_lich_hen", maLichHen);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<LichHenModel>().FirstOrDefault();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        public bool Sua(LichHenModel model)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_lich_hen_sua",
                "@ma_lich_hen", model.ma_lich_hen,
                "@ma_bac_si", model.ma_bac_si,
                "@thoi_gian_hen", model.thoi_gian_hen,
                "@ly_do_kham", model.ly_do_kham,
                "@trang_thai", model.trang_thai);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

        /*public bool Xoa(int maLichHen)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_lich_hen_xoa", "@ma_lich_hen", maLichHen);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }*/
        public bool Huy(int maLichHen)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_lich_hen_huy", "@ma_lich_hen", maLichHen);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

    }
}