using Model;
using System.Collections.Generic;

namespace BLL.GiaoDien
{
    public interface IBenhNhanBusiness
    {
        List<BenhNhanModel> LayDanhSach(string tuKhoa);
        BenhNhanModel LayTheoId(int maBenhNhan);
        bool Them(BenhNhanModel model);
        bool Sua(BenhNhanModel model);

    }
}