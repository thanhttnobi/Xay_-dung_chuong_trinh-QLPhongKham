using Model;
using System.Collections.Generic;

namespace BLL.GiaoDien
{
    public interface IPhieuKhamBusiness
    {
        bool ThemPhieuKhamVaKeDon(PhieuKhamModel model);
        PhieuKhamModel LayDonThuocDeIn(int maPhieuKham);

        List<PhieuKhamModel> LayDanhSach(int? maBenhNhan);
        bool Sua(PhieuKhamModel model);
    }
}