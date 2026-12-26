using BLL.GiaoDien;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Model;

namespace API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class ThuocController : ControllerBase
    {
        private IThuocBusiness _bus;
        public ThuocController(IThuocBusiness bus)
        {
            _bus = bus;
        }

        [HttpGet("danh-sach")]
        public IActionResult LayDanhSach(string? tenThuoc = "")
        {
            return Ok(_bus.LayDanhSach(tenThuoc));
        }

        

        

        
        [HttpPost("them")]
        public IActionResult Them([FromBody] ThuocModel model)
        {
            if (string.IsNullOrWhiteSpace(model.ten_thuoc))
                return BadRequest(new { thanh_cong = false, message = "Tên thuốc không được để trống!" });
            if (model.don_gia < 0 || model.so_luong_ton < 0)
                return BadRequest(new { thanh_cong = false, message = "Đơn giá và số lượng tồn không được là số âm!" });

            bool kq = _bus.Them(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Thêm thuốc mới thất bại!" });

            return Ok(new { thanh_cong = true, message = "Thêm thuốc mới thành công!" });
        }

        [HttpPut("sua")]
        public IActionResult Sua([FromBody] ThuocModel model)
        {
            if (model.ma_thuoc <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã thuốc không hợp lệ!" });
            if (model.don_gia < 0 || model.so_luong_ton < 0)
                return BadRequest(new { thanh_cong = false, message = "Đơn giá và số lượng tồn không được là số âm!" });

            bool kq = _bus.Sua(model);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Cập nhật thuốc thất bại!" });

            return Ok(new { thanh_cong = true, message = "Cập nhật thuốc thành công!" });
        }

        [HttpPost("xuat-thuoc/{maDonThuoc}")]
        public IActionResult XuatThuocTheoDon(int maDonThuoc)
        {
            if (maDonThuoc <= 0)
                return BadRequest(new { thanh_cong = false, message = "Mã đơn thuốc không hợp lệ!" });

            bool kq = _bus.XuatThuocTheoDon(maDonThuoc);
            if (!kq)
                return BadRequest(new { thanh_cong = false, message = "Xuất thuốc thất bại!" });

            return Ok(new { thanh_cong = true, message = "Đã xuất thuốc và trừ tồn kho thành công!" });
        }

    }
}
