import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import '../App.css'
import './DashboardPage.css'

export function DashboardPage() {
  const { user, logout } = useAuth()

  return (
    <div className="dashboard dashboard--health">
      <header className="dash-nav">
        <div className="dash-nav__inner">
          <Link to="/" className="dash-nav__logo" aria-label="Trang chủ MedAssist">
            <span
              className="dash-nav__logo-mark dash-nav__logo-mark--health"
              aria-hidden
            />
            MedAssist
          </Link>
          <nav className="dash-nav__links" aria-label="Chính">
            <a href="#overview">Tổng quan</a>
            <a href="#dich-vu">Dịch vụ</a>
            <a href="#huong-dan">Hướng dẫn</a>
            <a href="#ho-tro">Hỗ trợ</a>
            {user ? (
              <Link to="/chat" className="dash-nav__chat">
                Trợ lý AI
              </Link>
            ) : null}
          </nav>
          <div className="dash-nav__actions">
            {user ? (
              <>
                <span className="dash-nav__user" title={user.email}>
                  {user.email}
                </span>
                <button
                  type="button"
                  className="dash-nav__logout"
                  onClick={() => logout()}
                >
                  Đăng xuất
                </button>
              </>
            ) : (
              <Link to="/login" className="dash-nav__login">
                Đăng nhập
              </Link>
            )}
          </div>
        </div>
      </header>

      <main id="overview">
        <section className="dash-hero" aria-labelledby="hero-heading">
          <div className="dash-hero__glow" aria-hidden />
          <div className="dash-hero__content">
            <p className="dash-brand-tagline">Nền tảng chăm sóc sức khỏe thông minh</p>
            <p className="dash-eyebrow">Chăm sóc chủ động</p>
            <h1 id="hero-heading" className="dash-hero__title">
              Sức khỏe của bạn,
              <br />
              <span className="dash-hero__title-muted">đồng hành mỗi ngày.</span>
            </h1>
            <p className="dash-hero__subtitle">
              Kết hợp trí tuệ nhân tạo y tế (MedAssist) với quy trình hướng dẫn rõ ràng — từ mô tả
              triệu chứng, gợi ý chuyên khoa, đến lộ trình đặt lịch và các dịch vụ sức khỏe mở rộng.
            </p>
            <div className="dash-trust-badges" aria-label="Cam kết dịch vụ">
              <span className="dash-trust-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinejoin="round"
                  />
                </svg>
                Bảo mật &amp; riêng tư
              </span>
              <span className="dash-trust-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" />
                  <path
                    d="M12 6v6l4 2"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                Hỗ trợ 24/7
              </span>
              <span className="dash-trust-badge">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <path
                    d="M4 19.5A2.5 2.5 0 016.5 17H20"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                  <path
                    d="M6.5 2H20v20H6.5A2.5 2.5 0 014 19.5v-15A2.5 2.5 0 016.5 2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  />
                </svg>
                Hướng dẫn sử dụng đi kèm
              </span>
            </div>
            <div className="dash-hero__ctas">
              {user ? (
                <Link className="dash-link dash-link--primary" to="/chat">
                  Mở trợ lý AI MedAssist
                </Link>
              ) : (
                <Link className="dash-link dash-link--primary" to="/login">
                  Đăng nhập để dùng AI
                </Link>
              )}
              <a className="dash-link dash-link--secondary" href="#dich-vu">
                Xem dịch vụ ›
              </a>
            </div>
          </div>
        </section>

        <section id="huong-dan" className="dash-guide" aria-labelledby="guide-heading">
          <div className="dash-section-head">
            <h2 id="guide-heading" className="dash-section-title">
              Bắt đầu trong vài bước
            </h2>
            <p className="dash-section-desc">
              Luồng thiết kế cho người dùng mới — an toàn, minh bạch, không thay thế chẩn đoán bác sĩ.
            </p>
          </div>
          <div className="dash-guide__grid">
            <article className="dash-guide__card">
              <span className="dash-guide__step" aria-hidden>
                1
              </span>
              <h3 className="dash-guide__title">Đăng nhập tài khoản</h3>
              <p className="dash-guide__desc">
                Trợ lý AI y tế chỉ khả dụng sau khi xác thực, giúp bảo vệ dữ liệu và phân luồng hỗ trợ
                rõ ràng.
              </p>
            </article>
            <article className="dash-guide__card">
              <span className="dash-guide__step" aria-hidden>
                2
              </span>
              <h3 className="dash-guide__title">Trò chuyện với MedAssist</h3>
              <p className="dash-guide__desc">
                Mô tả triệu chứng bằng ngôn ngữ tự nhiên. Hệ thống phân loại chủ đề y tế, gợi ý hướng
                tham khảo và chuyên khoa phù hợp (tham khảo catalog).
              </p>
            </article>
            <article className="dash-guide__card">
              <span className="dash-guide__step" aria-hidden>
                3
              </span>
              <h3 className="dash-guide__title">Đặt lịch &amp; dịch vụ</h3>
              <p className="dash-guide__desc">
                Lộ trình đặt lịch khám và dịch vụ sức khỏe đang được mở rộng — ưu tiên an toàn và
                trải nghiệm liền mạch.
              </p>
            </article>
          </div>
        </section>

        <section id="analytics" className="dash-stats" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="visually-hidden">
            Chỉ số minh họa nền tảng
          </h2>
          <ul className="dash-stats__grid">
            <li className="dash-stat">
              <span className="dash-stat__label">Người dùng kết nối (minh họa)</span>
              <span className="dash-stat__value">12,8K+</span>
              <span className="dash-stat__delta dash-stat__delta--up">
                Cộng đồng tin dùng nền tảng
              </span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Phản hồi AI trung bình</span>
              <span className="dash-stat__value">&lt; 3s</span>
              <span className="dash-stat__delta dash-stat__delta--down">
                Tối ưu trải nghiệm hội thoại
              </span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Khung hỗ trợ</span>
              <span className="dash-stat__value">24/7</span>
              <span className="dash-stat__delta">Luôn sẵn sàng tiếp nhận yêu cầu</span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Chuyên khoa gợi ý (catalog)</span>
              <span className="dash-stat__value">5+</span>
              <span className="dash-stat__delta dash-stat__delta--up">
                Tim mạch, tiêu hóa, hô hấp…
              </span>
            </li>
          </ul>
        </section>

        <section id="dich-vu" className="dash-bento" aria-labelledby="bento-heading">
          <div className="dash-section-head">
            <h2 id="bento-heading" className="dash-section-title">
              Dịch vụ nổi bật
            </h2>
            <p className="dash-section-desc">
              Trung tâm điều phối thông tin sức khỏe — AI hỗ trợ, con người quyết định điều trị.
            </p>
          </div>
          <div className="dash-bento__grid">
            <article className="dash-tile dash-tile--wide dash-tile--dark">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Trợ lý AI MedAssist</h3>
                <p className="dash-tile__desc">
                  Phân tích chủ đề y tế, thu thập triệu chứng, gợi ý hướng tham khảo và kết nối với
                  danh mục khoa — bác sĩ trong hệ thống (khi có dữ liệu). Luôn kèm khuyến cáo: không
                  thay thế khám trực tiếp.
                </p>
                {user ? (
                  <Link className="dash-tile__link" to="/chat">
                    Bắt đầu trò chuyện ›
                  </Link>
                ) : (
                  <Link className="dash-tile__link" to="/login">
                    Đăng nhập để dùng ›
                  </Link>
                )}
              </div>
              <div className="dash-tile__visual dash-tile__visual--pulse" aria-hidden />
            </article>
            <article className="dash-tile dash-tile--tall">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Đặt lịch khám</h3>
                <p className="dash-tile__desc">
                  Đặt lịch theo mức độ ưu tiên, chọn khung giờ phù hợp và xác nhận thông tin — đang
                  triển khai theo lộ trình sản phẩm.
                </p>
                <span className="dash-tile__soon">Sắp ra mắt</span>
              </div>
              <div className="dash-tile__visual dash-tile__visual--calendar" aria-hidden>
                <svg width="56" height="56" viewBox="0 0 24 24" fill="none" aria-hidden>
                  <rect
                    x="3"
                    y="4"
                    width="18"
                    height="18"
                    rx="2"
                    stroke="rgba(3,105,161,0.5)"
                    strokeWidth="1.5"
                  />
                  <path d="M3 10h18" stroke="rgba(3,105,161,0.5)" strokeWidth="1.5" />
                  <path
                    d="M8 2v4M16 2v4"
                    stroke="rgba(3,105,161,0.5)"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                  />
                  <circle cx="12" cy="15" r="2" fill="rgba(14,116,144,0.35)" />
                </svg>
              </div>
            </article>
            <article className="dash-tile">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Theo dõi &amp; nhắc lịch</h3>
                <p className="dash-tile__desc">
                  Gợi ý theo dõi triệu chứng và nhắc tái khám — phát triển dần cùng hồ sơ cá nhân.
                </p>
                <a className="dash-tile__link" href="#huong-dan">
                  Xem hướng dẫn ›
                </a>
              </div>
            </article>
            <article className="dash-tile dash-tile--health-accent">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Gói sức khỏe &amp; tư vấn</h3>
                <p className="dash-tile__desc">
                  Tư vấn dinh dưỡng, sàng lọc và các gói dịch vụ phòng bệnh — mở rộng theo từng giai
                  đoạn.
                </p>
                <a className="dash-tile__link" href="#ho-tro">
                  Liên hệ tư vấn ›
                </a>
              </div>
            </article>
          </div>
        </section>

        <p className="dash-disclaimer">
          Thông tin trên trang mang tính giới thiệu và minh họa. MedAssist không thay thế chẩn đoán
          hoặc điều trị của bác sĩ. Trường hợp cấp cứu, gọi 115 hoặc đến cơ sở y tế gần nhất.
        </p>

        <section id="ho-tro" className="dash-strip dash-strip--health">
          <div className="dash-strip__inner">
            <div>
              <h2 className="dash-strip__title">Cần hỗ trợ ngay?</h2>
              <p className="dash-strip__desc">
                Đội ngũ vận hành và kênh AI MedAssist sẵn sàng hướng dẫn bạn sử dụng dịch vụ an toàn
                và hiệu quả.
              </p>
            </div>
            {user ? (
              <Link className="dash-link dash-link--inverse" to="/chat">
                Chat với trợ lý ›
              </Link>
            ) : (
              <Link className="dash-link dash-link--inverse" to="/login">
                Đăng nhập ›
              </Link>
            )}
          </div>
        </section>
      </main>

      <footer className="dash-footer">
        <div className="dash-footer__cols">
          <div>
            <p className="dash-footer__heading">Dịch vụ</p>
            <ul>
              <li>
                <Link to="/chat">Trợ lý AI MedAssist</Link>
              </li>
              <li>
                <a href="#dich-vu">Đặt lịch &amp; dịch vụ</a>
              </li>
              <li>
                <a href="#huong-dan">Hướng dẫn sử dụng</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="dash-footer__heading">Tài nguyên</p>
            <ul>
              <li>
                <a href="#overview">Tổng quan nền tảng</a>
              </li>
              <li>
                <a href="#analytics">Chỉ số minh họa</a>
              </li>
              <li>
                <a href="#ho-tro">Trung tâm hỗ trợ</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="dash-footer__heading">Pháp lý &amp; an toàn</p>
            <ul>
              <li>
                <a href="#overview">Quyền riêng tư dữ liệu y tế</a>
              </li>
              <li>
                <a href="#overview">Điều khoản sử dụng</a>
              </li>
              <li>
                <span className="dash-footer__muted">Không bán dữ liệu sức khỏe cho bên thứ ba.</span>
              </li>
            </ul>
          </div>
        </div>
        <div className="dash-footer__legal">
          <p>
            © {new Date().getFullYear()} MedAssist Care. Nền tảng hướng tới chăm sóc sức khỏe chủ
            động.
          </p>
          <p>
            <span className="dash-footer__note">
              Giao diện lấy cảm hứng tối giản, tập trung nội dung y tế.
            </span>
          </p>
        </div>
      </footer>
    </div>
  )
}
