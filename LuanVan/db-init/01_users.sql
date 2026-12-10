CREATE DATABASE IF NOT EXISTS nguoi_dung
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
USE nguoi_dung;

SET NAMES utf8mb4;
SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
SET FOREIGN_KEY_CHECKS = 0;
START TRANSACTION;
SET time_zone = "+00:00";

DROP TABLE IF EXISTS `nhat_ky_nguoi_dung`;
DROP TABLE IF EXISTS `nguoi_dung`;

-- =========================================
-- 1. BẢNG NGƯỜI DÙNG
-- =========================================
CREATE TABLE `nguoi_dung` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `ho_ten` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `email` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `ten_dang_nhap` varchar(191) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `mat_khau` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `anh_dai_dien` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `tieu_su` text COLLATE utf8mb4_unicode_ci,
  `dang_hoat_dong` tinyint(1) NOT NULL DEFAULT 1,
  `vai_tro` enum('ADMIN', 'USER') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'USER',
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `ngay_cap_nhat` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `ngay_xoa` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_nguoi_dung_email` (`email`),
  UNIQUE KEY `uq_nguoi_dung_ten_dang_nhap` (`ten_dang_nhap`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `nguoi_dung` (`id`, `ho_ten`, `email`, `ten_dang_nhap`, `mat_khau`, `anh_dai_dien`, `tieu_su`, `dang_hoat_dong`, `vai_tro`, `ngay_tao`, `ngay_cap_nhat`, `ngay_xoa`) VALUES
(1, 'Gia Han', 'nguyengiahan1803@gmail.com', NULL, '$2y$12$KS/tw4L.WR3mMtHEC6S3LuV7XnlW8dobOvjs0bcUytR119DbmpiPq', NULL, NULL, 1, 'ADMIN', '2026-10-21 07:57:43', '2026-10-21 07:57:43', NULL),
(3, 'NĐP', 'ndp@example.com', 'ndp', '$2y$12$3JKbfh1bok.nzbTqxbNgcuYmMygLzolkRz15icAxfs.As/fDbmGBu', NULL, NULL, 1, 'ADMIN', '2026-10-21 09:41:48', '2026-11-03 08:27:02', NULL),
(4, 'Hân', 'han@gmail.com', 'hanne', '$2b$12$vIzgFU/9GLcXo8hU6JG3n.D.xUDOGnjRsVSRTGrHu/tjF/SOAqpCS', NULL, NULL, 1, 'ADMIN', '2026-10-28 06:04:04', '2026-10-28 06:04:04', NULL),
(6, 'Hè Hè', 'hehe@gmail.com', 'hehe', '$2b$12$ao7zKfIraHbW7z9Mp9mFN.ZUJT9.IRO9kEbvIvm3KE7doaZW7w8VK', NULL, NULL, 1, 'ADMIN', '2026-10-28 06:52:54', '2026-10-28 06:52:54', NULL),
(7, 'Me Me', 'meme@gmail.com', 'meme', '$2b$12$0Yhj7KpOqZB/6oVpz297O.dZO1BXmIt8cc.SmIZOqsEUSZuCKgazi', NULL, NULL, 1, 'USER', '2026-10-30 08:07:32', '2026-10-30 08:07:32', NULL);

-- =========================================
-- 2. BẢNG NHẬT KÝ NGƯỜI DÙNG
-- =========================================
CREATE TABLE `nhat_ky_nguoi_dung` (
  `id` bigint UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_nguoi_dung` bigint UNSIGNED NOT NULL,
  `hanh_dong` varchar(191) COLLATE utf8mb4_unicode_ci NOT NULL,
  `dia_chi_ip` varchar(45) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `ngay_tao` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_nhat_ky_id_nguoi_dung` (`id_nguoi_dung`),
  CONSTRAINT `fk_nhat_ky_nguoi_dung` FOREIGN KEY (`id_nguoi_dung`) REFERENCES `nguoi_dung` (`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `nhat_ky_nguoi_dung` (`id`, `id_nguoi_dung`, `hanh_dong`, `dia_chi_ip`, `ngay_tao`) VALUES
(1, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 08:40:35'),
(2, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 08:40:58'),
(4, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 08:56:25'),
(5, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 08:58:22'),
(6, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 09:03:08'),
(7, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 09:04:54'),
(8, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 09:07:50'),
(9, 1, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 09:11:14'),
(10, 3, 'LOGIN_SUCCESS', '127.0.0.1', '2026-10-21 09:42:02');

SET FOREIGN_KEY_CHECKS = 1;
COMMIT;