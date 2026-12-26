using BLL.GiaoDien;
using DAL.GiaoDien;
using Model;
using System.Collections.Generic;

namespace BLL
{
    public class LichHenBusiness : ILichHenBusiness
    {
        private ILichHenRepository _res;
        public LichHenBusiness(ILichHenRepository res)
        {
            _res = res;
        }

        public bool DatLich(LichHenModel model)
        {
            return _res.DatLich(model);
        }

        public List<LichHenModel> LayDanhSach(int? maBacSi, int? maBenhNhan)
        {
            return _res.LayDanhSach(maBacSi, maBenhNhan);
        }

        public LichHenModel DuyetVaNhacLich(int maLichHen)
        {
            return _res.DuyetVaNhacLich(maLichHen);
        }

        public bool Sua(LichHenModel model) => _res.Sua(model);

        public bool Huy(int maLichHen) => _res.Huy(maLichHen);


    }
}