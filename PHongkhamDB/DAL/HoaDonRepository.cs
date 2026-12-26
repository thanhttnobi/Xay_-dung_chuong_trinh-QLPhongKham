using DAL.GiaoDien;
using DAL.TroGiup;
using Model;
using System;
using System.Collections.Generic;
using System.Linq;

namespace DAL
{
    public class HoaDonRepository : IHoaDonRepository
    {
        private IKetNoiCSDL _dbHelper;
        public HoaDonRepository(IKetNoiCSDL dbHelper)
        {
            _dbHelper = dbHelper;
        }

        public List<HoaDonModel> LayDanhSach()
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_hoa_don_danh_sach");
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<HoaDonModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public bool ThuPhiHoaDon(int maHoaDon, int maAdmin)
        {
            string msgError = "";
            try
            {
                _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_hoa_don_thu_phi",
                    "@ma_hoa_don", maHoaDon,
                    "@ma_admin", maAdmin);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return true;
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public HoaDonModel LayChiTietHoaDon(int maHoaDon)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_hoa_don_lay_chi_tiet",
                    "@ma_hoa_don", maHoaDon);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<HoaDonModel>().FirstOrDefault();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }

        public List<BaoCaoDoanhThuBacSiModel> BaoCaoDoanhThuBacSi(DateTime? tuNgay, DateTime? denNgay)
        {
            string msgError = "";
            try
            {
                var dt = _dbHelper.ExecuteSProcedureReturnDataTable(out msgError, "sp_bao_cao_doanh_thu_bac_si",
                    "@tu_ngay", tuNgay,
                    "@den_ngay", denNgay);
                if (!string.IsNullOrEmpty(msgError))
                    throw new Exception(msgError);
                return dt.ConvertTo<BaoCaoDoanhThuBacSiModel>().ToList();
            }
            catch (Exception ex)
            {
                throw ex;
            }
        }
        /*public bool Xoa(int maHoaDon)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_hoa_don_xoa", "@ma_hoa_don", maHoaDon);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }*/
        public bool HuyHoaDon(int maHoaDon)
        {
            string msgError = "";
            _dbHelper.ExecuteScalarSProcedureWithTransaction(out msgError, "sp_hoa_don_huy", "@ma_hoa_don", maHoaDon);
            if (!string.IsNullOrEmpty(msgError)) throw new Exception(msgError);
            return true;
        }

    }
}