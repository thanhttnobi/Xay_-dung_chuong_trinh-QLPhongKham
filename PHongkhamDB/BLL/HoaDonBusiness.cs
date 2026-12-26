using BLL.GiaoDien;
using DAL.GiaoDien;
using Model;
using System;
using System.Collections.Generic;

namespace BLL
{
    public class HoaDonBusiness : IHoaDonBusiness
    {
        private IHoaDonRepository _res;
        public HoaDonBusiness(IHoaDonRepository res)
        {
            _res = res;
        }

        public List<HoaDonModel> LayDanhSach()
        {
            return _res.LayDanhSach();
        }

        public bool ThuPhiHoaDon(int maHoaDon, int maAdmin)
        {
            return _res.ThuPhiHoaDon(maHoaDon, maAdmin);
        }

        public HoaDonModel LayChiTietHoaDon(int maHoaDon)
        {
            return _res.LayChiTietHoaDon(maHoaDon);
        }

        public List<BaoCaoDoanhThuBacSiModel> BaoCaoDoanhThuBacSi(DateTime? tuNgay, DateTime? denNgay)
        {
            return _res.BaoCaoDoanhThuBacSi(tuNgay, denNgay);
        }
        public bool HuyHoaDon(int maHoaDon) => _res.HuyHoaDon(maHoaDon);

    }
}