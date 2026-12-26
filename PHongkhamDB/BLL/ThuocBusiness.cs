using BLL.GiaoDien;
using DAL.GiaoDien;
using Model;
using System.Collections.Generic;

namespace BLL
{
    public class ThuocBusiness : IThuocBusiness
    {
        private IThuocRepository _res;
        public ThuocBusiness(IThuocRepository res)
        {
            _res = res;
        }

        public List<ThuocModel> LayDanhSach(string tenThuoc)
        {
            return _res.LayDanhSach(tenThuoc);
        }

        public bool Them(ThuocModel model)
        {
            return _res.Them(model);
        }

        public bool Sua(ThuocModel model)
        {
            return _res.Sua(model);
        }

        public bool XuatThuocTheoDon(int maDonThuoc)
        {
            return _res.XuatThuocTheoDon(maDonThuoc);
        }

    }
}