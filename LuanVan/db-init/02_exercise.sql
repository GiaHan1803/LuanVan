CREATE DATABASE IF NOT EXISTS bai_tap
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE bai_tap;

SET NAMES utf8mb4;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET time_zone = "+00:00";

DROP TABLE IF EXISTS `tien_do_bai_tap`;
DROP TABLE IF EXISTS `cau_hoi`;
DROP TABLE IF EXISTS `bai_tap`;
DROP TABLE IF EXISTS `chuong`;

-- =========================================
-- 1. BẢNG CHƯƠNG
-- =========================================
CREATE TABLE `chuong` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ten` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `thu_tu` int NOT NULL DEFAULT 0,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `chuong` (`id`, `ten`, `thu_tu`) VALUES
(1, 'CHƯƠNG 1: TỪ VỰNG & NGỮ PHÁP CƠ BẢN', 1),
(2, 'CHƯƠNG 2: VƯƠN TỚI NHỮNG VÌ SAO', 2);

-- =========================================
-- 2. BẢNG BÀI TẬP
-- =========================================
CREATE TABLE `bai_tap` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_chuong` bigint UNSIGNED NOT NULL,
  `tieu_de` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `logo` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `loai_bai_tap` enum('tu_vung', 'ngu_phap') COLLATE utf8mb4_unicode_ci NOT NULL,
  `thu_tu` int NOT NULL DEFAULT 0,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_bai_tap_id_chuong` (`id_chuong`),
  CONSTRAINT `fk_bai_tap_chuong` FOREIGN KEY (`id_chuong`) REFERENCES `chuong` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `bai_tap` (`id`, `id_chuong`, `tieu_de`, `logo`, `loai_bai_tap`, `thu_tu`) VALUES
(1, 1, 'Bài 1: Động vật (Animals)', 'icons/cat.png', 'tu_vung', 1),
(2, 1, 'Bài 2: Gia đình (Family & Friends)', 'icons/family.png', 'tu_vung', 2),
(3, 1, 'Bài 3: Thì Hiện Tại Đơn (Present Simple)', 'icons/grammar.png', 'ngu_phap', 3),
(4, 2, 'Bài 1: Vũ trụ (Space & Stars)', 'icons/space.png', 'tu_vung', 1),
(5, 2, 'Bài 2: Thì Quá Khứ Tiếp Diễn (Past Continuous)', 'icons/grammar.png', 'ngu_phap', 2);

-- =========================================
-- 3. BẢNG CÂU HỎI
-- =========================================
CREATE TABLE `cau_hoi` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_bai_tap` bigint UNSIGNED NOT NULL,
  `loai_cau_hoi` enum('trac_nghiem', 'sap_xep_cau') COLLATE utf8mb4_unicode_ci NOT NULL,
  `cau_tieng_anh` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `cau_tieng_viet` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `du_lieu_cau_hoi` json NOT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_cau_hoi_id_bai_tap` (`id_bai_tap`),
  CONSTRAINT `fk_cau_hoi_bai_tap` FOREIGN KEY (`id_bai_tap`) REFERENCES `bai_tap` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `cau_hoi` (`id`, `id_bai_tap`, `loai_cau_hoi`, `cau_tieng_anh`, `cau_tieng_viet`, `du_lieu_cau_hoi`) VALUES
-- Bài 1: Animals
(1,  1, 'trac_nghiem', 'The cat is sleeping on the mat.', 'Con mèo đang ngủ trên tấm thảm.', '{"highlight": "The cat", "options": ["Con chó", "Con mèo", "Con chim", "Con cá"], "correct_answer": "Con mèo"}'),
(2,  1, 'trac_nghiem', 'The dog is running in the park.', 'Con chó đang chạy trong công viên.', '{"highlight": "The dog", "options": ["Con mèo", "Con chó", "Con chim", "Con bò"], "correct_answer": "Con chó"}'),
(3,  1, 'trac_nghiem', 'The bird is singing a beautiful song.', 'Con chim đang hót một bài hát hay.', '{"highlight": "The bird", "options": ["Con cá", "Con gà", "Con chim", "Con vịt"], "correct_answer": "Con chim"}'),
(4,  1, 'trac_nghiem', 'The fish swims fast in the river.', 'Con cá bơi nhanh trên sông.', '{"highlight": "The fish", "options": ["Con cá", "Con lợn", "Con rắn", "Con thỏ"], "correct_answer": "Con cá"}'),
(5,  1, 'trac_nghiem', 'The rabbit has long ears.', 'Con thỏ có đôi tai dài.', '{"highlight": "The rabbit", "options": ["Con sóc", "Con thỏ", "Con chuột", "Con khỉ"], "correct_answer": "Con thỏ"}'),

-- Bài 2: Family & Friends
(6,  2, 'trac_nghiem', 'My mother loves cooking delicious food.', 'Mẹ của tôi rất thích nấu ăn.', '{"highlight": "mother", "options": ["Bố", "Mẹ", "Anh trai", "Em gái"], "correct_answer": "Mẹ"}'),
(7,  2, 'trac_nghiem', 'My father works at a big company.', 'Bố của tôi làm việc ở một công ty lớn.', '{"highlight": "father", "options": ["Ông", "Bố", "Chú", "Anh họ"], "correct_answer": "Bố"}'),
(8,  2, 'trac_nghiem', 'My brother plays football every weekend.', 'Anh trai tôi chơi bóng đá mỗi cuối tuần.', '{"highlight": "brother", "options": ["Em gái", "Chị gái", "Anh trai", "Bạn thân"], "correct_answer": "Anh trai"}'),
(9,  2, 'trac_nghiem', 'My sister is studying at university.', 'Chị gái tôi đang học đại học.', '{"highlight": "sister", "options": ["Chị gái", "Em gái", "Mẹ", "Cô giáo"], "correct_answer": "Chị gái"}'),
(10, 2, 'trac_nghiem', 'My best friend always makes me laugh.', 'Người bạn thân nhất của tôi luôn làm tôi cười.', '{"highlight": "best friend", "options": ["Hàng xóm", "Đồng nghiệp", "Bạn thân", "Thầy giáo"], "correct_answer": "Bạn thân"}'),

-- Bài 3: Simple Present Tense
(11, 3, 'sap_xep_cau', 'White bear likes eating fresh fish.', 'Gấu trắng rất thích ăn cá tươi.', '{"correct": "White bear likes eating fresh fish.", "fragments": ["fresh fish.", "likes eating", "White bear"]}'),
(12, 3, 'sap_xep_cau', 'She goes to school every day.', 'Cô ấy đi học mỗi ngày.', '{"correct": "She goes to school every day.", "fragments": ["every day.", "to school", "She goes"]}'),
(13, 3, 'sap_xep_cau', 'He drinks coffee in the morning.', 'Anh ấy uống cà phê vào buổi sáng.', '{"correct": "He drinks coffee in the morning.", "fragments": ["in the morning.", "drinks coffee", "He"]}'),
(14, 3, 'sap_xep_cau', 'They play football on Sundays.', 'Họ chơi bóng đá vào các ngày Chủ nhật.', '{"correct": "They play football on Sundays.", "fragments": ["football", "They play", "on Sundays."]}'),
(15, 3, 'sap_xep_cau', 'My cat sleeps on the sofa.', 'Con mèo của tôi ngủ trên ghế sofa.', '{"correct": "My cat sleeps on the sofa.", "fragments": ["sleeps", "on the sofa.", "My cat"]}'),

-- Bài 4: Space & Stars
(16, 4, 'trac_nghiem', 'The shining stars are beautiful tonight.', 'Những ngôi sao lấp lánh thật đẹp.', '{"highlight": "stars", "options": ["Mặt trăng", "Mặt trời", "Ngôi sao", "Hành tinh"], "correct_answer": "Ngôi sao"}'),
(17, 4, 'trac_nghiem', 'The moon shines bright at night.', 'Mặt trăng chiếu sáng vào ban đêm.', '{"highlight": "The moon", "options": ["Mặt trăng", "Sao chổi", "Thiên hà", "Vũ trụ"], "correct_answer": "Mặt trăng"}'),
(18, 4, 'trac_nghiem', 'The sun rises in the east every morning.', 'Mặt trời mọc ở phía đông mỗi buổi sáng.', '{"highlight": "The sun", "options": ["Mặt trăng", "Mặt trời", "Ngôi sao", "Trái đất"], "correct_answer": "Mặt trời"}'),
(19, 4, 'trac_nghiem', 'An astronaut travels in space.', 'Phi hành gia du hành trong vũ trụ.', '{"highlight": "astronaut", "options": ["Bác sĩ", "Phi hành gia", "Kỹ sư", "Nhà khoa học"], "correct_answer": "Phi hành gia"}'),
(20, 4, 'trac_nghiem', 'The Earth goes around the Sun.', 'Trái đất quay quanh Mặt trời.', '{"highlight": "The Earth", "options": ["Sao Hỏa", "Mặt trăng", "Trái đất", "Sao Mộc"], "correct_answer": "Trái đất"}'),

-- Bài 5: Past Continuous
(21, 5, 'sap_xep_cau', 'She was reading a book when I called.', 'Cô ấy đang đọc sách khi tôi gọi.', '{"correct": "She was reading a book when I called.", "fragments": ["when I called.", "a book", "She was reading"]}'),
(22, 5, 'sap_xep_cau', 'They were playing football at 5pm.', 'Họ đang chơi bóng đá lúc 5 giờ chiều.', '{"correct": "They were playing football at 5pm.", "fragments": ["at 5pm.", "football", "They were playing"]}'),
(23, 5, 'sap_xep_cau', 'I was sleeping when the rain started.', 'Tôi đang ngủ khi trời bắt đầu mưa.', '{"correct": "I was sleeping when the rain started.", "fragments": ["I was sleeping", "started.", "when the rain"]}'),
(24, 5, 'sap_xep_cau', 'He was watching TV while she was cooking.', 'Anh ấy đang xem TV trong khi cô ấy đang nấu ăn.', '{"correct": "He was watching TV while she was cooking.", "fragments": ["while she", "was cooking.", "He was watching TV"]}'),
(25, 5, 'sap_xep_cau', 'We were having dinner at that time.', 'Chúng tôi đang ăn tối vào lúc đó.', '{"correct": "We were having dinner at that time.", "fragments": ["at that time.", "We were", "having dinner"]}');

-- =========================================
-- 4. BẢNG TIẾN ĐỘ BÀI TẬP (Soft link: id_nguoi_dung -> nguoi_dung.id)
-- =========================================
CREATE TABLE `tien_do_bai_tap` (
  `id_nguoi_dung` bigint UNSIGNED NOT NULL,
  `id_bai_tap` bigint UNSIGNED NOT NULL,
  `da_hoan_thanh` tinyint(1) NOT NULL DEFAULT 0,
  `ngay_hoan_thanh` datetime DEFAULT NULL,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id_nguoi_dung`, `id_bai_tap`),
  KEY `idx_tien_do_bai_tap_id_bai_tap` (`id_bai_tap`),
  CONSTRAINT `fk_tien_do_bai_tap` FOREIGN KEY (`id_bai_tap`) REFERENCES `bai_tap` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu khớp với các tài khoản thật trong nguoi_dung (3: NĐP, 6: Hè Hè, 7: Me Me)
INSERT INTO `tien_do_bai_tap` (`id_nguoi_dung`, `id_bai_tap`, `da_hoan_thanh`, `ngay_hoan_thanh`) VALUES
(3, 1, 1, '2026-11-04 13:10:00'),
(3, 2, 1, '2026-11-04 13:25:00'),
(6, 1, 1, '2026-11-04 14:00:00'),
(7, 1, 0, NULL);

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;
