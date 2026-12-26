using Model;
using System.Collections.Generic;

namespace BLL.GiaoDien
{
    public interface IThuocBusiness
    {
        List<ThuocModel> LayDanhSach(string tenThuoc);
        bool Them(ThuocModel model);
        bool Sua(ThuocModel model);
        bool XuatThuocTheoDon(int maDonThuoc);

    }
}