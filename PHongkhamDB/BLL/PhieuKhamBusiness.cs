using BLL.GiaoDien;
using DAL.GiaoDien;
using Model;

namespace BLL
{
    public class PhieuKhamBusiness : IPhieuKhamBusiness
    {
        private IPhieuKhamRepository _res;
        public PhieuKhamBusiness(IPhieuKhamRepository res)
        {
            _res = res;
        }

        public bool ThemPhieuKhamVaKeDon(PhieuKhamModel model)
        {
            return _res.ThemPhieuKhamVaKeDon(model);
        }

        public PhieuKhamModel LayDonThuocDeIn(int maPhieuKham)
        {
            return _res.LayDonThuocDeIn(maPhieuKham);
        }
        public List<PhieuKhamModel> LayDanhSach(int? maBenhNhan) => _res.LayDanhSach(maBenhNhan);
        public bool Sua(PhieuKhamModel model) => _res.Sua(model);
    }
}