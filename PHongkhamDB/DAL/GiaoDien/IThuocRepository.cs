using Model;
using System.Collections.Generic;

namespace DAL.GiaoDien
{
    public interface IThuocRepository
    {
        List<ThuocModel> LayDanhSach(string tenThuoc);
        bool Them(ThuocModel model);
        bool Sua(ThuocModel model);
        bool XuatThuocTheoDon(int maDonThuoc);

    }
}