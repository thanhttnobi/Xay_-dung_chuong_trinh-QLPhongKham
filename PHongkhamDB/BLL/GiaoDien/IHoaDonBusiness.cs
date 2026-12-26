using Model;
using System;
using System.Collections.Generic;

namespace BLL.GiaoDien
{
    public interface IHoaDonBusiness
    {
        List<HoaDonModel> LayDanhSach();
        bool ThuPhiHoaDon(int maHoaDon, int maAdmin);
        HoaDonModel LayChiTietHoaDon(int maHoaDon);
        List<BaoCaoDoanhThuBacSiModel> BaoCaoDoanhThuBacSi(DateTime? tuNgay, DateTime? denNgay);
        bool HuyHoaDon(int maHoaDon);

    }
}