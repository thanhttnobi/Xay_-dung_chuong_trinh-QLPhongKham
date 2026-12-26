using Model;
using System.Collections.Generic;

namespace DAL.GiaoDien
{
    public interface IBenhNhanRepository
    {
        List<BenhNhanModel> LayDanhSach(string tuKhoa);
        BenhNhanModel LayTheoId(int maBenhNhan);
        bool Them(BenhNhanModel model);
        bool Sua(BenhNhanModel model);
    }
}