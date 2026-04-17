import './App.css'

function App() {
  return (
    <div className="dashboard">
      <header className="dash-nav">
        <div className="dash-nav__inner">
          <a href="#/" className="dash-nav__logo" aria-label="Trang chủ">
            <span className="dash-nav__logo-mark" aria-hidden />
            Studio
          </a>
          <nav className="dash-nav__links" aria-label="Chính">
            <a href="#overview">Tổng quan</a>
            <a href="#analytics">Phân tích</a>
            <a href="#projects">Dự án</a>
            <a href="#support">Hỗ trợ</a>
          </nav>
          <div className="dash-nav__actions">
            <button type="button" className="dash-nav__icon" aria-label="Tìm kiếm">
              <svg width="15" height="15" viewBox="0 0 15 15" fill="none" aria-hidden>
                <path
                  d="M10 10.5L13.5 14M12 6.5C12 9.53757 9.53757 12 6.5 12C3.46243 12 1 9.53757 1 6.5C1 3.46243 3.46243 1 6.5 1C9.53757 1 12 3.46243 12 6.5Z"
                  stroke="currentColor"
                  strokeWidth="1.25"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <button type="button" className="dash-nav__icon" aria-label="Tài khoản">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
                <path
                  d="M8 8C9.933 8 11 6.933 11 5C11 3.067 9.933 2 8 2C6.067 2 5 3.067 5 5C5 6.933 6.067 8 8 8ZM8 9.5C5.51472 9.5 2 10.6193 2 13V14H14V13C14 10.6193 10.4853 9.5 8 9.5Z"
                  fill="currentColor"
                />
              </svg>
            </button>
          </div>
        </div>
      </header>

      <main id="overview">
        <section className="dash-hero" aria-labelledby="hero-heading">
          <div className="dash-hero__glow" aria-hidden />
          <div className="dash-hero__content">
            <p className="dash-eyebrow">Dashboard</p>
            <h1 id="hero-heading" className="dash-hero__title">
              Mọi thứ bạn cần.
              <br />
              <span className="dash-hero__title-muted">Một nơi duy nhất.</span>
            </h1>
            <p className="dash-hero__subtitle">
              Theo dõi hiệu suất, dự án và đội nhóm với giao diện tối giản, dễ đọc —
              lấy cảm hứng từ Apple.
            </p>
            <div className="dash-hero__ctas">
              <a className="dash-link dash-link--primary" href="#analytics">
                Xem phân tích
              </a>
              <a className="dash-link dash-link--secondary" href="#projects">
                Dự án của bạn ›
              </a>
            </div>
          </div>
        </section>

        <section id="analytics" className="dash-stats" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="visually-hidden">
            Số liệu nhanh
          </h2>
          <ul className="dash-stats__grid">
            <li className="dash-stat">
              <span className="dash-stat__label">Doanh thu</span>
              <span className="dash-stat__value">$48.2M</span>
              <span className="dash-stat__delta dash-stat__delta--up">+12.4% so với quý trước</span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Người dùng hoạt động</span>
              <span className="dash-stat__value">128K</span>
              <span className="dash-stat__delta dash-stat__delta--up">+3.1%</span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Thời gian phản hồi</span>
              <span className="dash-stat__value">42ms</span>
              <span className="dash-stat__delta dash-stat__delta--down">−8ms</span>
            </li>
            <li className="dash-stat">
              <span className="dash-stat__label">Hoàn thành mục tiêu</span>
              <span className="dash-stat__value">94%</span>
              <span className="dash-stat__delta">Ổn định</span>
            </li>
          </ul>
        </section>

        <section id="projects" className="dash-bento" aria-labelledby="bento-heading">
          <div className="dash-section-head">
            <h2 id="bento-heading" className="dash-section-title">
              Nổi bật
            </h2>
            <p className="dash-section-desc">Thẻ lớn, khoảng trắng rộng, tập trung vào nội dung.</p>
          </div>
          <div className="dash-bento__grid">
            <article className="dash-tile dash-tile--wide dash-tile--dark">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Phân tích thời gian thực</h3>
                <p className="dash-tile__desc">Biểu đồ và cảnh báo được tinh chỉnh cho màn hình lớn.</p>
                <a className="dash-tile__link" href="#">
                  Tìm hiểu thêm ›
                </a>
              </div>
              <div className="dash-tile__visual dash-tile__visual--chart" aria-hidden />
            </article>
            <article className="dash-tile dash-tile--tall">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Đồng bộ đám mây</h3>
                <p className="dash-tile__desc">Mọi thiết bị, cùng một trải nghiệm.</p>
              </div>
              <div className="dash-tile__visual dash-tile__visual--orb" aria-hidden />
            </article>
            <article className="dash-tile">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">Bảo mật</h3>
                <p className="dash-tile__desc">Mã hóa đầu cuối theo mặc định.</p>
                <a className="dash-tile__link" href="#">
                  Chi tiết ›
                </a>
              </div>
            </article>
            <article className="dash-tile dash-tile--accent">
              <div className="dash-tile__text">
                <h3 className="dash-tile__title">API &amp; tích hợp</h3>
                <p className="dash-tile__desc">Webhook, SDK, tài liệu đầy đủ.</p>
              </div>
            </article>
          </div>
        </section>

        <section id="support" className="dash-strip">
          <div className="dash-strip__inner">
            <div>
              <h2 className="dash-strip__title">Sẵn sàng khi bạn cần.</h2>
              <p className="dash-strip__desc">Hỗ trợ 24/7 và cộng đồng nhà phát triển.</p>
            </div>
            <a className="dash-link dash-link--inverse" href="#">
              Liên hệ ›
            </a>
          </div>
        </section>
      </main>

      <footer className="dash-footer">
        <div className="dash-footer__cols">
          <div>
            <p className="dash-footer__heading">Khám phá</p>
            <ul>
              <li>
                <a href="#">Bảng điều khiển</a>
              </li>
              <li>
                <a href="#">Báo cáo</a>
              </li>
              <li>
                <a href="#">Cài đặt</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="dash-footer__heading">Tài nguyên</p>
            <ul>
              <li>
                <a href="#">Tài liệu</a>
              </li>
              <li>
                <a href="#">Trạng thái hệ thống</a>
              </li>
              <li>
                <a href="#">Bảo mật</a>
              </li>
            </ul>
          </div>
          <div>
            <p className="dash-footer__heading">Công ty</p>
            <ul>
              <li>
                <a href="#">Giới thiệu</a>
              </li>
              <li>
                <a href="#">Tuyển dụng</a>
              </li>
              <li>
                <a href="#">Liên hệ</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="dash-footer__legal">
          <p>Copyright © {new Date().getFullYear()} Studio. Giao diện lấy cảm hứng từ Apple.</p>
          <p>
            <a href="https://www.apple.com/">apple.com</a>
          </p>
        </div>
      </footer>
    </div>
  )
}

export default App
