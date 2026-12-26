using Model;
using System.Collections.Generic;

namespace DAL.GiaoDien
{
    public interface ILichHenRepository
    {
        bool DatLich(LichHenModel model);
        List<LichHenModel> LayDanhSach(int? maBacSi, int? maBenhNhan);
        LichHenModel DuyetVaNhacLich(int maLichHen);

        bool Sua(LichHenModel model);
        bool Huy(int maLichHen);

    }
}