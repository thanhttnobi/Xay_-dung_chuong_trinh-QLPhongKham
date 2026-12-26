using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;
using Serilog;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class PhieuKhamController : ControllerBase
    {
        private IPhieuKhamBusiness _bus;
        public PhieuKhamController(IPhieuKhamBusiness bus)
        {
            _bus = bus;
        }


       

        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach(int? maBenhNhan = null)
        {
            return Ok(_bus.LayDanhSach(maBenhNhan));
        }

        
        [HttpPost("them-phieu-kham")]
        public IActionResult ThemPhieuKhamVaKeDon([FromBody] PhieuKhamModel model)
        {
            if (model.ma_benh_nhan <= 0 || model.ma_bac_si <= 0)
                return BadRequest(new { thanh_cong = false, message = "Thiếu thông tin bệnh nhân hoặc bác sĩ khám!" });

            if (model.tien_kham < 0)
                return BadRequest(new { thanh_cong = false, message = "Tiền khám không được nhỏ hơn 0!" });

            bool kq = _bus.ThemPhieuKhamVaKeDon(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Lưu phiếu khám và kê đơn thất bại!" });

            Log.Information("AUDIT LOG - Bac si ID={MaBacSi} da kham va ke don cho Benh nhan ID={MaBenhNhan}, Chan doan: {ChanDoan}",
                model.ma_bac_si, model.ma_benh_nhan, model.chan_doan);

            return Ok(new { thanh_cong = true, message = "Đã lưu kết quả khám, kê đơn thuốc và tạo hóa đơn!" });
        }

        [HttpGet("in-don-thuoc/{id}")]
        public IActionResult LayDonThuocDeIn(int id)
        {
            var data = _bus.LayDonThuocDeIn(id);
            if (data == null)
                return NotFound(new { thanh_cong = false, message = $"Không tìm thấy phiếu khám có mã {id}!" });

            Log.Information("AUDIT LOG - Xem va in don thuoc cua Phieu kham ID={MaPhieuKham}", id);
            return Ok(data);
        }

        [HttpPut("sua")]
        public IActionResult Sua([FromBody] PhieuKhamModel model)
        {
            if (model.ma_phieu_kham <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã phiếu khám không hợp lệ!" });

            bool kq = _bus.Sua(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Cập nhật phiếu khám thất bại!" });

            return Ok(new { thanh_cong = true, message = "Cập nhật phiếu khám thành công!" });
        }

    }
}
