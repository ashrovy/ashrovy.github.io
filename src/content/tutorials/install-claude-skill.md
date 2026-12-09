---
title: Cara Memasang Claude Skill di Claude Code
description: Panduan dasar memasang sebuah Claude Skill ke Claude Code, baik untuk satu project maupun untuk semua project di komputer kamu.
category: installation
difficulty: beginner
duration: 10
publishedAt: 2026-12-09
order: 1
relatedProducts:
  - ai-blog-automation
tags: [claude-code, claude-skill, instalasi]
---

Claude Skill adalah sebuah folder berisi file `SKILL.md` (instruksi untuk Claude) dan, bila perlu, file pendukung seperti template atau script. Setelah dipasang, Claude akan memakai skill itu ketika tugasmu cocok dengan deskripsinya.

## Yang kamu butuhkan

- Claude Code yang sudah terpasang dan bisa dijalankan.
- Folder skill yang ingin dipasang (berisi `SKILL.md`).

## Pilih lokasi pemasangan

| Lokasi | Path | Kapan dipakai |
| --- | --- | --- |
| Personal | `~/.claude/skills/<nama-skill>/` | Skill tersedia di semua project kamu. |
| Project | `.claude/skills/<nama-skill>/` di folder project | Skill hanya untuk project itu dan bisa ikut di-commit untuk tim. |

## Langkah pemasangan

1. Ekstrak file skill yang kamu terima (jika berbentuk `.zip`).
2. Salin foldernya ke salah satu lokasi di atas. Pastikan `SKILL.md` berada langsung di dalam folder skill, bukan di subfolder lain.
3. Mulai sesi Claude Code baru di project kamu.
4. Jalankan tugas yang sesuai dengan skill tersebut, atau panggil skill-nya dengan namanya.

## Kalau skill tidak terbaca

- Cek kembali struktur foldernya: `<nama-skill>/SKILL.md`.
- Pastikan bagian atas `SKILL.md` berisi `name` dan `description` yang valid.
- Tutup sesi lalu buka sesi Claude Code yang baru.

> Setiap AI Skill di website ini akan dilengkapi tutorial instalasinya sendiri. Halaman ini adalah panduan umum yang berlaku untuk semua skill.
