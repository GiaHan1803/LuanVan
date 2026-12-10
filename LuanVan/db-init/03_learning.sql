CREATE DATABASE IF NOT EXISTS hoc_tap
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE hoc_tap;

SET NAMES utf8mb4;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET time_zone = "+00:00";

DROP TABLE IF EXISTS `tien_do_cau_hoi`;
DROP TABLE IF EXISTS `lua_chon`;
DROP TABLE IF EXISTS `cau_hoi`;
DROP TABLE IF EXISTS `cong_thuc`;
DROP TABLE IF EXISTS `tu_vung`;
DROP TABLE IF EXISTS `tien_do_bai_hoc`;
DROP TABLE IF EXISTS `bai_hoc`;
DROP TABLE IF EXISTS `chu_de`;

-- =====================================================================
-- 1. BẢNG CHỦ ĐỀ
-- =====================================================================
CREATE TABLE `chu_de` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `thu_tu` int NOT NULL DEFAULT 0,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chu_de` (`id`, `ten`, `thu_tu`, `ngay_tao`) VALUES
(1, 'Tiếng Anh Giao Tiếp Cơ Bản', 1, '2026-11-04 12:57:52'),
(2, 'Ngữ Pháp Nền Tảng (Grammar Essentials)', 2, '2026-11-04 12:57:52'),
(3, 'Tiếng Anh Công Sở & Phỏng Vấn', 3, '2026-11-04 12:57:52'),
(4, 'Luyện Thi IELTS & Học Thuật', 4, '2026-11-04 12:57:52');

-- =====================================================================
-- 2. BẢNG BÀI HỌC
-- =====================================================================
CREATE TABLE `bai_hoc` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_chu_de` bigint UNSIGNED NOT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mo_ta` text COLLATE utf8mb4_unicode_ci,
  `loai_bai_hoc` enum('tu_vung', 'ngu_phap') COLLATE utf8mb4_unicode_ci NOT NULL,
  `thu_tu` int NOT NULL DEFAULT 0,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bai_hoc_id_chu_de` (`id_chu_de`),
  CONSTRAINT `fk_bai_hoc_chu_de` FOREIGN KEY (`id_chu_de`) REFERENCES `chu_de` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `bai_hoc` (`id`, `id_chu_de`, `tieu_de`, `logo`, `mo_ta`, `loai_bai_hoc`, `thu_tu`, `ngay_tao`) VALUES
(1, 1, 'Chào hỏi và Tự giới thiệu bản thân', 'icons/greeting.png', 'Từ vựng nền tảng giúp bạn chào hỏi tự nhiên, giới thiệu tên tuổi, nghề nghiệp và sở thích.', 'tu_vung', 1, '2026-11-04 12:57:52'),
(2, 1, 'Giao tiếp khi đi Cafe và Nhà hàng', 'icons/restaurant.png', 'Từ vựng thông dụng khi gọi món, đặt bàn và thanh toán tại quán cafe hoặc nhà hàng.', 'tu_vung', 2, '2026-11-04 12:57:52'),
(3, 2, 'Thì Hiện Tại Đơn (Present Simple)', 'icons/clock.png', 'Nắm vững cấu trúc khẳng định, phủ định, nghi vấn và dấu hiệu nhận biết thì hiện tại đơn.', 'ngu_phap', 1, '2026-11-04 12:57:52'),
(4, 2, 'Thì Quá Khứ Đơn (Past Simple)', 'icons/history.png', 'Quy tắc chia động từ có quy tắc, bất quy tắc và cách đặt câu phủ định, nghi vấn quá khứ đơn.', 'ngu_phap', 2, '2026-11-04 12:57:52'),
(5, 3, 'Gửi Email Công Việc Chuyên Nghiệp', 'icons/email.png', 'Cấu trúc mở đầu, trình bày mục đích và kết thúc email chuẩn văn hóa doanh nghiệp.', 'ngu_phap', 1, '2026-11-04 12:57:52'),
(6, 4, 'Paraphrasing trong IELTS Writing Task 2', 'icons/ielts.png', 'Chiến thuật viết lại câu bằng từ đồng nghĩa và chuyển đổi cấu trúc mà không làm đổi nghĩa gốc.', 'ngu_phap', 1, '2026-11-04 12:57:52'),
(7, 3, 'Từ vựng Công sở & Phỏng vấn', 'icons/office.png', 'Các từ vựng thiết yếu thường gặp trong môi trường làm việc và buổi phỏng vấn tuyển dụng.', 'tu_vung', 2, '2026-11-04 12:57:52');

-- =====================================================================
-- 3. BẢNG TỪ VỰNG
-- =====================================================================
CREATE TABLE `tu_vung` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_bai_hoc` bigint UNSIGNED NOT NULL,
  `tieng_anh` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `tieng_viet` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phien_am` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_hinh_anh` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `duong_dan_am_thanh` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `vi_du_tieng_anh` text COLLATE utf8mb4_unicode_ci,
  `dich_nghia_tieng_viet` text COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tu_vung_id_bai_hoc` (`id_bai_hoc`),
  CONSTRAINT `fk_tu_vung_bai_hoc` FOREIGN KEY (`id_bai_hoc`) REFERENCES `bai_hoc` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `tu_vung` (`id`, `id_bai_hoc`, `tieng_anh`, `tieng_viet`, `phien_am`, `duong_dan_hinh_anh`, `duong_dan_am_thanh`, `vi_du_tieng_anh`, `dich_nghia_tieng_viet`, `ngay_tao`) VALUES
-- Bài 1
(1, 1, 'Introduce', 'Giới thiệu', '/ˌɪntrəˈdjuːs/', 'images/introduce.jpg', 'audio/introduce.mp3', 'Let me introduce myself to the team.', 'Để tôi giới thiệu bản thân với toàn đội.', '2026-11-04 12:57:52'),
(2, 1, 'Greeting', 'Lời chào hỏi', '/ˈɡriː.tɪŋ/', 'images/greeting.jpg', 'audio/greeting.mp3', 'He gave me a friendly greeting.', 'Anh ấy đã dành cho tôi một lời chào thân thiện.', '2026-11-04 12:57:52'),
(3, 1, 'Handshake', 'Cái bắt tay', '/ˈhænd.ʃeɪk/', 'images/handshake.jpg', 'audio/handshake.mp3', 'We sealed the deal with a handshake.', 'Chúng tôi chốt thỏa thuận bằng một cái bắt tay.', '2026-11-04 12:57:52'),
(4, 1, 'Occupation', 'Nghề nghiệp', '/ˌɒk.jʊˈpeɪ.ʃən/', 'images/occupation.jpg', 'audio/occupation.mp3', 'Please write your name and occupation on the form.', 'Vui lòng ghi tên và nghề nghiệp của bạn vào biểu mẫu.', '2026-11-04 12:57:52'),
(5, 1, 'Hobby', 'Sở thích cá nhân', '/ˈhɒb.i/', 'images/hobby.jpg', 'audio/hobby.mp3', 'My favorite hobby is gardening on weekends.', 'Sở thích yêu thích của tôi là làm vườn vào cuối tuần.', '2026-11-04 12:57:52'),

-- Bài 2
(6, 2, 'Receipt', 'Hóa đơn / Biên lai', '/rɪˈsiːt/', 'images/receipt.jpg', 'audio/receipt.mp3', 'Could I have the receipt, please?', 'Làm ơn cho tôi xin hóa đơn thanh toán được không?', '2026-11-04 12:57:52'),
(7, 2, 'Menu', 'Thực đơn', '/ˈmen.juː/', 'images/menu.jpg', 'audio/menu.mp3', 'Could we have the menu, please?', 'Cho chúng tôi xin thực đơn được không?', '2026-11-04 12:57:52'),
(8, 2, 'Delicious', 'Ngon miệng', '/dɪˈlɪʃ.əs/', 'images/delicious.jpg', 'audio/delicious.mp3', 'This soup is absolutely delicious.', 'Món súp này thực sự rất ngon.', '2026-11-04 12:57:52'),
(9, 2, 'Beverage', 'Đồ uống / Thức uống', '/ˈbev.ər.ɪdʒ/', 'images/beverage.jpg', 'audio/beverage.mp3', 'Would you like a hot or cold beverage?', 'Bạn muốn dùng đồ uống nóng hay lạnh?', '2026-11-04 12:57:52'),
(10, 2, 'Reservation', 'Sự đặt bàn trước', '/ˌrez.əˈveɪ.ʃən/', 'images/reservation.jpg', 'audio/reservation.mp3', 'I have a table reservation for two at 7 PM.', 'Tôi có đặt trước một bàn cho hai người lúc 7 giờ tối.', '2026-11-04 12:57:52'),

-- Bài 7
(11, 7, 'Colleague', 'Đồng nghiệp', '/ˈkɒl.iːɡ/', 'images/colleague.jpg', 'audio/colleague.mp3', 'She is a very supportive colleague at the office.', 'Cô ấy là một đồng nghiệp rất nhiệt tình hỗ trợ tại văn phòng.', '2026-11-04 12:57:52'),
(12, 7, 'Deadline', 'Hạn chót', '/ˈded.laɪn/', 'images/deadline.jpg', 'audio/deadline.mp3', 'We must finish this project before the Friday deadline.', 'Chúng ta phải hoàn thành dự án này trước hạn chót thứ Sáu.', '2026-11-04 12:57:52'),
(13, 7, 'Resume', 'Sơ yếu lý lịch (CV)', '/ˈrez.juː.meɪ/', 'images/resume.jpg', 'audio/resume.mp3', 'Please attach your updated resume to the email.', 'Vui lòng đính kèm bản CV mới nhất của bạn vào email.', '2026-11-04 12:57:52'),
(14, 7, 'Candidate', 'Ứng viên', '/ˈkæn.dɪ.dət/', 'images/candidate.jpg', 'audio/candidate.mp3', 'There are five strong candidates for this engineering role.', 'Có năm ứng viên sáng giá cho vị trí kỹ sư này.', '2026-11-04 12:57:52'),
(15, 7, 'Promotion', 'Sự thăng chức', '/prəˈməʊ.ʃən/', 'images/promotion.jpg', 'audio/promotion.mp3', 'He received a well-deserved promotion last month.', 'Anh ấy đã nhận được quyết định thăng chức xứng đáng vào tháng trước.', '2026-11-04 12:57:52');

-- =====================================================================
-- 4. BẢNG CÔNG THỨC
-- =====================================================================
CREATE TABLE `cong_thuc` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_bai_hoc` bigint UNSIGNED NOT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `phan_tich` text COLLATE utf8mb4_unicode_ci,
  `loai_cong_thuc` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `noi_dung` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cong_thuc_id_bai_hoc` (`id_bai_hoc`),
  CONSTRAINT `fk_cong_thuc_bai_hoc` FOREIGN KEY (`id_bai_hoc`) REFERENCES `bai_hoc` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `cong_thuc` (`id`, `id_bai_hoc`, `tieu_de`, `phan_tich`, `loai_cong_thuc`, `noi_dung`, `ngay_tao`) VALUES
(1, 3, 'Khẳng định Hiện Tại Đơn với Động Từ Thường', 'Diễn tả thói quen, lịch trình hoặc sự thật hiển nhiên. Chủ ngữ ngôi thứ 3 số ít (He/She/It/Danh từ số ít) phải thêm s/es vào động từ.', 'Ngữ pháp', 'S + V(s/es) + O / Adv', '2026-11-04 12:57:52'),
(2, 3, 'Phủ định và Nghi vấn Hiện Tại Đơn', 'Mượn trợ động từ Do (I/You/We/They) hoặc Does (He/She/It); khi đã có trợ động từ thì động từ chính luôn trở về nguyên mẫu không chia.', 'Ngữ pháp', '(-) S + do/does + not + V_inf | (?) Do/Does + S + V_inf?', '2026-11-04 12:57:52'),
(3, 4, 'Khẳng định Quá Khứ Đơn', 'Diễn tả hành động đã xảy ra và kết thúc hoàn toàn trong quá khứ (yesterday, last night, ago). Dùng V-ed với động từ có quy tắc hoặc V2 với động từ bất quy tắc.', 'Ngữ pháp', 'S + V2/ed + O', '2026-11-04 12:57:52'),
(4, 4, 'Phủ định và Nghi vấn Quá Khứ Đơn', 'Mượn trợ động từ Did cho mọi chủ ngữ; động từ chính bắt buộc đưa về dạng nguyên mẫu (V_inf), không chia V2/ed nữa.', 'Ngữ pháp', '(-) S + did + not + V_inf | (?) Did + S + V_inf?', '2026-11-04 12:57:52'),
(5, 5, 'Mở đầu Email trang trọng & nêu mục đích', 'Kính gửi người nhận kèm danh xưng (Mr./Ms.) và họ (Last name), sau đó vào thẳng lý do gửi thư bằng cấu trúc "I am writing to...".', 'Email', 'Dear Mr./Ms. [Last Name], I am writing to [inform/request/confirm]...', '2026-11-04 12:57:52'),
(6, 5, 'Câu kết và Lời chào kết thúc Email chuyên nghiệp', 'Thể hiện mong muốn nhận phản hồi một cách lịch sự trước khi ký tên bằng các cụm trang trọng như "Best regards," hoặc "Sincerely,".', 'Email', 'I look forward to hearing from you. Best regards, [Your Name]', '2026-11-04 12:57:52'),
(7, 6, 'Paraphrase bằng Từ đồng nghĩa (Synonyms)', 'Thay thế các danh từ, động từ hoặc tính từ chính trong đề bài bằng từ đồng nghĩa có cùng sắc thái học thuật để tránh lặp từ.', 'IELTS Writing', 'Original Keyword -> Academic Synonym (VD: many people -> a large number of individuals)', '2026-11-04 12:57:52'),
(8, 6, 'Paraphrase bằng Đổi câu Chủ động sang Bị động', 'Đưa tân ngữ lên làm chủ ngữ mới và chia động từ theo cấu trúc bị động (be + V3/ed), giúp thay đổi hoàn toàn khung câu mà giữ nguyên ý.', 'IELTS Writing', 'Active: S + V + O  ==>  Passive: O + be + V3/ed (+ by S)', '2026-11-04 12:57:52');

-- =====================================================================
-- 5. BẢNG CÂU HỎI (MINI-QUIZ)
-- =====================================================================
CREATE TABLE `cau_hoi` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_cong_thuc` bigint UNSIGNED NOT NULL,
  `noi_dung_cau_hoi` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cau_hoi_id_cong_thuc` (`id_cong_thuc`),
  CONSTRAINT `fk_cau_hoi_cong_thuc` FOREIGN KEY (`id_cong_thuc`) REFERENCES `cong_thuc` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `cau_hoi` (`id`, `id_cong_thuc`, `noi_dung_cau_hoi`, `ngay_tao`) VALUES
(1, 1, 'Chọn dạng đúng của động từ: "She usually _______ (go) to the library on Saturdays."', '2026-11-04 12:57:52'),
(2, 1, 'Chọn câu đúng ngữ pháp diễn tả sự thật hiển nhiên ở thì Hiện Tại Đơn:', '2026-11-04 12:57:52'),
(3, 2, 'Chuyển câu sau sang thể phủ định: "They play football every Sunday."', '2026-11-04 12:57:52'),
(4, 2, 'Chọn câu nghi vấn đúng ở thì Hiện Tại Đơn:', '2026-11-04 12:57:52'),
(5, 3, 'Chọn dạng quá khứ đơn (V2) đúng của động từ bất quy tắc "buy":', '2026-11-04 12:57:52'),
(6, 3, 'Điền động từ đúng: "We _______ dinner at 7 PM last night."', '2026-11-04 12:57:52'),
(7, 4, 'Chuyển câu sau sang thể phủ định Quá Khứ Đơn: "She went to the party yesterday."', '2026-11-04 12:57:52'),
(8, 4, 'Chọn câu hỏi đúng ở thì Quá Khứ Đơn:', '2026-11-04 12:57:52'),
(9, 5, 'Cách chào mở đầu email trang trọng khi biết họ người nhận là Smith:', '2026-11-04 12:57:52'),
(10, 5, 'Câu nào phù hợp nhất để nêu mục đích thông báo đổi lịch họp trong email công việc?', '2026-11-04 12:57:52'),
(11, 6, 'Lời kết email trang trọng và phổ biến nhất trong môi trường doanh nghiệp là cụm từ nào?', '2026-11-04 12:57:52'),
(12, 6, 'Chọn câu kết lịch sự thể hiện mong muốn sớm nhận được phản hồi:', '2026-11-04 12:57:52'),
(13, 7, 'Cách paraphrase học thuật phù hợp nhất cho cụm "many people think" là gì?', '2026-11-04 12:57:52'),
(14, 7, 'Cụm từ nào paraphrase chính xác cho "harmful to the environment"?', '2026-11-04 12:57:52'),
(15, 8, 'Chuyển câu sau sang bị động để paraphrase: "Governments should invest more money in education."', '2026-11-04 12:57:52'),
(16, 8, 'Chuyển câu sau sang bị động: "Technology has changed the way people communicate."', '2026-11-04 12:57:52');

-- =====================================================================
-- 6. BẢNG LỰA CHỌN
-- =====================================================================
CREATE TABLE `lua_chon` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_cau_hoi` bigint UNSIGNED NOT NULL,
  `dap_an` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `la_dap_an_dung` tinyint(1) NOT NULL DEFAULT 0,
  `giai_thich` text COLLATE utf8mb4_unicode_ci,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_lua_chon_id_cau_hoi` (`id_cau_hoi`),
  CONSTRAINT `fk_lua_chon_cau_hoi` FOREIGN KEY (`id_cau_hoi`) REFERENCES `cau_hoi` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `lua_chon` (`id_cau_hoi`, `dap_an`, `la_dap_an_dung`, `giai_thich`) VALUES
-- Câu 1
(1, 'go', 0, 'Chủ ngữ "She" là ngôi thứ 3 số ít nên không dùng động từ nguyên mẫu.'),
(1, 'going', 0, 'Thiếu to be và sai thì vì câu có trạng từ tần suất "usually".'),
(1, 'goes', 1, 'Chủ ngữ "She" ngôi thứ 3 số ít nên "go" thêm "es" thành "goes".'),
(1, 'went', 0, '"went" là quá khứ đơn, không đi với thói quen hiện tại "usually".'),

-- Câu 2
(2, 'The Sun rise in the East.', 0, '"The Sun" là danh từ số ít nên động từ "rise" phải thêm "s".'),
(2, 'The Sun rises in the East.', 1, 'Sự thật hiển nhiên chia Hiện tại đơn; chủ ngữ số ít nên dùng "rises".'),
(2, 'The Sun is rising in the East.', 0, 'Không dùng Hiện tại tiếp diễn để diễn tả chân lý luôn đúng.'),
(2, 'The Sun rose in the East.', 0, 'Không dùng Quá khứ đơn cho sự thật hiển nhiên.'),

-- Câu 3
(3, 'They do not play football every Sunday.', 1, 'Chủ ngữ "They" mượn trợ động từ "do" + not + động từ nguyên mẫu "play".'),
(3, 'They does not play football every Sunday.', 0, '"does not" chỉ dùng cho ngôi thứ 3 số ít (He/She/It).'),
(3, 'They not play football every Sunday.', 0, 'Thiếu trợ động từ "do" trước "not".'),
(3, 'They are not play football every Sunday.', 0, 'Không dùng "are not" đứng trước động từ thường nguyên mẫu.'),

-- Câu 4
(4, 'Do he work on weekends?', 0, 'Chủ ngữ "he" phải mượn trợ động từ "Does", không dùng "Do".'),
(4, 'Does he works on weekends?', 0, 'Đã mượn "Does" thì động từ "work" phải về nguyên mẫu, không thêm "s".'),
(4, 'Is he work on weekends?', 0, 'Sai trợ động từ; động từ thường "work" phải mượn "Does".'),
(4, 'Does he work on weekends?', 1, 'Cấu trúc chuẩn: Does + chủ ngữ số ít (he) + động từ nguyên mẫu (work).'),

-- Câu 5
(5, 'buyed', 0, '"buy" là động từ bất quy tắc, không thêm "-ed".'),
(5, 'bought', 1, 'Động từ bất quy tắc: buy -> bought -> bought.'),
(5, 'brought', 0, '"brought" là quá khứ của "bring" (mang đến), không phải "buy".'),
(5, 'buying', 0, 'Đây là dạng V-ing, không phải dạng quá khứ V2.'),

-- Câu 6
(6, 'eat', 0, '"last night" là dấu hiệu quá khứ nên không dùng "eat" ở hiện tại.'),
(6, 'eated', 0, '"eat" là động từ bất quy tắc, không thêm "-ed".'),
(6, 'ate', 1, 'Quá khứ đơn của "eat" là "ate", phù hợp với "last night".'),
(6, 'was eat', 0, 'Sai cấu trúc ngữ pháp; không ghép "was" với động từ nguyên mẫu.'),

-- Câu 7
(7, 'She did not went to the party yesterday.', 0, 'Sau "did not" động từ phải về nguyên mẫu "go", không giữ "went".'),
(7, 'She does not go to the party yesterday.', 0, '"yesterday" là quá khứ nên phải dùng "did not", không dùng "does not".'),
(7, 'She was not go to the party yesterday.', 0, 'Động từ thường "go" phải mượn trợ động từ "did", không dùng "was".'),
(7, 'She did not go to the party yesterday.', 1, 'Đúng cấu trúc phủ định quá khứ đơn: S + did not + V_inf ("go").'),

-- Câu 8
(8, 'Did you finish the report last night?', 1, 'Cấu trúc nghi vấn quá khứ đơn chuẩn: Did + S + V_inf ("finish").'),
(8, 'Did you finished the report last night?', 0, 'Đã có "Did" đứng đầu thì "finish" không thêm "-ed".'),
(8, 'Do you finished the report last night?', 0, 'Sai cả trợ động từ hiện tại "Do" lẫn việc chia "finished".'),
(8, 'Were you finish the report last night?', 0, 'Động từ thường "finish" phải mượn trợ động từ "Did".'),

-- Câu 9
(9, 'Hey Smith,', 0, 'Quá suồng sã, không phù hợp với email công việc trang trọng.'),
(9, 'Dear Mr. Smith,', 1, 'Chuẩn mực trang trọng: dùng "Dear" + danh xưng (Mr./Ms.) + họ (Last name).'),
(9, 'Hi bro Smith,', 0, 'Ngôn ngữ thân mật, thiếu chuyên nghiệp trong môi trường doanh nghiệp.'),
(9, 'To Smith:', 0, 'Cộc lốc và thiếu lịch sự khi mở đầu email.'),

-- Câu 10
(10, 'I tell you the meeting moved.', 0, 'Câu cụt ngủn, thiếu lịch sự và sai sắc thái giao tiếp công sở.'),
(10, 'Change the meeting time now.', 0, 'Câu mệnh lệnh trực tiếp, gây cảm giác bất lịch sự.'),
(10, 'I am writing to inform you about the schedule change.', 1, 'Cấu trúc "I am writing to inform you about..." rất chuẩn mực và rõ ràng.'),
(10, 'You know we changed the meeting.', 0, 'Văn nói thiếu trang trọng, không nên dùng trong email doanh nghiệp.'),

-- Câu 11
(11, 'See ya,', 0, 'Rất suồng sã, chỉ dùng khi nhắn tin với bạn bè thân thiết.'),
(11, 'Bye,', 0, 'Quá ngắn gọn, thiếu tính trang trọng cho email công việc.'),
(11, 'Best regards,', 1, 'Lời kết thư trang trọng, lịch sự và phổ biến nhất trong business email.'),
(11, 'Love,', 0, 'Chỉ dùng cho gia đình hoặc người thân thiết, không dùng trong công việc.'),

-- Câu 12
(12, 'Reply to me fast.', 0, 'Câu mệnh lệnh thiếu lịch sự trong giao tiếp chuyên nghiệp.'),
(12, 'I look forward to hearing from you soon.', 1, 'Cấu trúc "look forward to + V-ing" là câu kết lịch sự chuẩn mực trong email.'),
(12, 'I look forward to hear from you soon.', 0, 'Sai ngữ pháp: sau "look forward to" phải là danh động từ (V-ing), không phải V_inf.'),
(12, 'Text me back when free.', 0, 'Văn phong nhắn tin cá nhân, không phù hợp cho email công việc.'),

-- Câu 13
(13, 'A large number of individuals believe', 1, 'Thay "many people" bằng "a large number of individuals" và "think" bằng "believe" đúng văn phong học thuật.'),
(13, 'Lots of guys feel', 0, '"Lots of" và "guys" là văn nói không trang trọng, bị trừ điểm trong IELTS Writing.'),
(13, 'Every human knows', 0, 'Làm thay đổi nghĩa gốc ("nhiều người nghĩ" khác hoàn toàn "mọi người đều biết").'),
(13, 'Some people guess', 0, 'Làm lệch mức độ và nghĩa gốc ("many" khác "some", "think" khác "guess").'),

-- Câu 14
(14, 'good for nature', 0, 'Ngược hoàn toàn nghĩa gốc ("harmful" là có hại).'),
(14, 'bad for stuff outside', 0, 'Từ vựng quá sơ cấp và không trang trọng ("stuff outside").'),
(14, 'detrimental to the natural surroundings', 1, '"detrimental to" là từ học thuật đồng nghĩa với "harmful to", "natural surroundings" thay cho "environment".'),
(14, 'boring to the environment', 0, 'Sai nghĩa ("boring" nghĩa là nhàm chán, không phải có hại).'),

-- Câu 15
(15, 'More money should invest in education by governments.', 0, 'Thiếu "be" và chưa chia quá khứ phân từ "invested" cho cấu trúc bị động.'),
(15, 'More money should be invested in education by governments.', 1, 'Đúng cấu trúc bị động với động từ khuyết thiếu: should + be + V3/ed ("invested").'),
(15, 'Education should be investing more money by governments.', 0, 'Sai tân ngữ làm chủ ngữ và sai dạng bị động (dùng V-ing thay vì V3/ed).'),
(15, 'Governments should be invested more money in education.', 0, 'Đảo sai chủ thể, làm biến dạng hoàn toàn nghĩa gốc của câu.'),

-- Câu 16
(16, 'The way people communicate has been changed by technology.', 1, 'Đúng cấu trúc bị động thì Hiện tại hoàn thành: has + been + V3/ed ("changed").'),
(16, 'The way people communicate was changed by technology.', 0, 'Đổi sai thì từ Hiện tại hoàn thành sang Quá khứ đơn.'),
(16, 'The way people communicate has changed by technology.', 0, 'Thiếu "been" trong cấu trúc bị động của thì Hiện tại hoàn thành.'),
(16, 'Technology has been changed the way people communicate.', 0, 'Chưa đưa tân ngữ lên làm chủ ngữ, dẫn tới sai ngữ pháp và sai nghĩa.');

-- =====================================================================
-- 7. BẢNG TIẾN ĐỘ BÀI HỌC (Soft link: id_nguoi_dung -> nguoi_dung.id)
-- =====================================================================
CREATE TABLE `tien_do_bai_hoc` (
  `id_nguoi_dung` bigint UNSIGNED NOT NULL,
  `id_bai_hoc` bigint UNSIGNED NOT NULL,
  `da_hoan_thanh` tinyint(1) NOT NULL DEFAULT 0,
  `ngay_hoan_thanh` datetime DEFAULT NULL,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_nguoi_dung`, `id_bai_hoc`),
  KEY `idx_tien_do_bai_hoc_id_bai_hoc` (`id_bai_hoc`),
  CONSTRAINT `fk_tien_do_bai_hoc` FOREIGN KEY (`id_bai_hoc`) REFERENCES `bai_hoc` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu khớp với nguoi_dung (3: NĐP, 6: Hè Hè, 7: Me Me)
INSERT INTO `tien_do_bai_hoc` (`id_nguoi_dung`, `id_bai_hoc`, `da_hoan_thanh`, `ngay_hoan_thanh`) VALUES
(3, 1, 1, '2026-11-04 13:00:00'),
(3, 2, 1, '2026-11-04 13:05:00'),
(3, 3, 0, NULL),
(6, 1, 1, '2026-11-04 13:10:00'),
(6, 3, 1, '2026-11-04 13:20:00'),
(6, 5, 1, '2026-11-04 13:30:00'),
(7, 6, 1, '2026-11-04 13:40:00');

-- =====================================================================
-- 8. BẢNG TIẾN ĐỘ CÂU HỎI (Soft link: id_nguoi_dung -> nguoi_dung.id)
-- =====================================================================
CREATE TABLE `tien_do_cau_hoi` (
  `id_nguoi_dung` bigint UNSIGNED NOT NULL,
  `id_cau_hoi` bigint UNSIGNED NOT NULL,
  `da_lam_dung` tinyint(1) NOT NULL DEFAULT 0,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_nguoi_dung`, `id_cau_hoi`),
  KEY `idx_tien_do_cau_hoi_id_cau_hoi` (`id_cau_hoi`),
  CONSTRAINT `fk_tien_do_cau_hoi` FOREIGN KEY (`id_cau_hoi`) REFERENCES `cau_hoi` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Khớp logic với tien_do_bai_hoc:
-- User 3: mới làm đúng 2/4 câu Bài 3 -> Bài 3 chưa hoàn thành (0)
-- User 6: làm đúng đủ 4/4 câu Bài 3 (1-4) & 4/4 câu Bài 5 (9-12) -> hoàn thành (1)
-- User 7: làm đúng đủ 4/4 câu Bài 6 (13-16) -> hoàn thành (1)
INSERT INTO `tien_do_cau_hoi` (`id_nguoi_dung`, `id_cau_hoi`, `da_lam_dung`) VALUES
(3, 1, 1),
(3, 2, 1),
(6, 1, 1),
(6, 2, 1),
(6, 3, 1),
(6, 4, 1),
(6, 9, 1),
(6, 10, 1),
(6, 11, 1),
(6, 12, 1),
(7, 13, 1),
(7, 14, 1),
(7, 15, 1),
(7, 16, 1);

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
