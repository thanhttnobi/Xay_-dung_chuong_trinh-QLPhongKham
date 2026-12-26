using BLL.GiaoDien;
using DAL.GiaoDien;
using Model;
using System.Collections.Generic;

namespace BLL
{
    public class BenhNhanBusiness : IBenhNhanBusiness
    {
        private IBenhNhanRepository _res;
        public BenhNhanBusiness(IBenhNhanRepository res)
        {
            _res = res;
        }

        public List<BenhNhanModel> LayDanhSach(string tuKhoa)
        {
            return _res.LayDanhSach(tuKhoa);
        }

        public BenhNhanModel LayTheoId(int maBenhNhan)
        {
            return _res.LayTheoId(maBenhNhan);
        }

        public bool Them(BenhNhanModel model)
        {
            return _res.Them(model);
        }

        public bool Sua(BenhNhanModel model)
        {
            return _res.Sua(model);
        }
    }
}