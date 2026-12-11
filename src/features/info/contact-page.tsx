import Link from "next/link";

import { CONTACT_EMAIL, InfoPage, InfoSection, InfoTable, SCHOOL } from "./info-page";

const mail = (address: string) => (
  <a href={`mailto:${address}`} className="font-semibold text-blue-700 hover:underline">
    {address}
  </a>
);

export function ContactPage() {
  return (
    <InfoPage
      eyebrow="Liên hệ"
      title="Liên hệ với chúng mình"
      description="Chúng mình luôn muốn nghe ý kiến của em, phụ huynh và thầy cô."
    >
      <InfoSection title="Thông tin liên hệ">
        <ul>
          <li>Email dự án: {mail(CONTACT_EMAIL)}</li>
          <li>Giáo viên hướng dẫn: Huỳnh Đặng Hải Âu, {mail("phongguitartainha@gmail.com")}</li>
          <li>{SCHOOL}, xã Vĩnh Hưng, tỉnh Tây Ninh</li>
        </ul>
      </InfoSection>

      <InfoSection title="Em nên liên hệ khi nào?">
        <InfoTable
          rows={[
            ["Việc", "Cách nhanh nhất"],
            ["Thấy bài học hoặc câu hỏi bị sai", "Gửi email, ghi rõ môn, tên bài và chỗ sai"],
            [
              "Gặp lỗi khi dùng website",
              "Gửi email kèm ảnh chụp màn hình, cho biết em dùng điện thoại hay máy tính",
            ],
            [
              "Thấy bài đăng hoặc bình luận không phù hợp",
              <>
                Bấm <strong>Báo cáo</strong> ngay trên bài đăng đó; thầy cô kiểm duyệt sẽ xem xét
              </>,
            ],
            ["Tài khoản bị khóa", "Gửi email từ chính địa chỉ Gmail em dùng để đăng nhập"],
            [
              "Phụ huynh muốn xem, sửa hoặc xóa dữ liệu của con",
              <>
                Gửi email, xem thêm mục &quot;Quyền của em và phụ huynh&quot; trong{" "}
                <Link href="/privacy" className="font-semibold text-blue-700 hover:underline">
                  Chính sách bảo mật
                </Link>
              </>,
            ],
          ]}
        />
        <p>
          Chúng mình sẽ cố gắng trả lời trong vòng 3 ngày làm việc. Đây là dự án của học sinh nên đôi khi trả
          lời chậm hơn, mong em thông cảm.
        </p>
      </InfoSection>
    </InfoPage>
  );
}
