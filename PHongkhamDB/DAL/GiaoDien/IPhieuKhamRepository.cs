using Model;
using System.Collections.Generic;

namespace DAL.GiaoDien
{
    public interface IPhieuKhamRepository
    {
        bool ThemPhieuKhamVaKeDon(PhieuKhamModel model);
        PhieuKhamModel LayDonThuocDeIn(int maPhieuKham);
        List<PhieuKhamModel> LayDanhSach(int? maBenhNhan);
        bool Sua(PhieuKhamModel model);
    }
}