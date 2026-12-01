/**
 * ATHENS Studio — Xưởng Xuất Ảnh Thẻ Tư Duy Socratic (Canvas 2D PNG)
 * Phương án 1: Tách thành module độc lập từ src/app.js (Zero-build GitHub Pages).
 */
(function (global) {
  'use strict';

  global.ATHENS_CREATE_THINKING_CARD_ENGINE = function createThinkingCardEngine(deps) {
    const {
      $,
      openModal,
      closeModal,
      showQuickToast,
      state,
      getElenchusSession,
      evaluateElenchusThinking,
      getCodexData,
      diagLog
    } = deps;

    const ThinkingCardEngine = {
      ratio: 'story', // 'story' (1080x1920) | 'square' (1080x1080)
      themeKey: 'acropolis',
      lastDataUrl: '',
      lastBlob: null,
      palettes: {
        acropolis: {
          name: 'Đêm Acropolis',
          bgTop: '#070c18',
          bgMid: '#0e172b',
          bgBot: '#090e1c',
          panelBg: 'rgba(18, 28, 50, 0.86)',
          panelBorder: 'rgba(217, 177, 84, 0.45)',
          gold: '#e3be68',
          goldSoft: '#f5dfa2',
          goldDim: 'rgba(217, 177, 84, 0.22)',
          textMain: '#f7f3e8',
          textSub: '#b8c4d9',
          accent: '#38bdf8',
          strong: '#34d399',
          developing: '#fbbf24',
          needs: '#fb7185',
          none: '#64748b'
        },
        terracotta: {
          name: 'Gốm Đỏ Attic',
          bgTop: '#140b08',
          bgMid: '#24140f',
          bgBot: '#120a07',
          panelBg: 'rgba(38, 22, 16, 0.88)',
          panelBorder: 'rgba(224, 152, 92, 0.48)',
          gold: '#e5a45c',
          goldSoft: '#f6d4a7',
          goldDim: 'rgba(224, 152, 92, 0.24)',
          textMain: '#f8efe6',
          textSub: '#d4b8a6',
          accent: '#f08a5d',
          strong: '#4ade80',
          developing: '#fbbf24',
          needs: '#fb7185',
          none: '#8c7569'
        },
        olive: {
          name: 'Ô-liu Cổ',
          bgTop: '#091410',
          bgMid: '#13261f',
          bgBot: '#08120e',
          panelBg: 'rgba(20, 38, 31, 0.88)',
          panelBorder: 'rgba(201, 176, 107, 0.48)',
          gold: '#d4bc74',
          goldSoft: '#eee0b2',
          goldDim: 'rgba(201, 176, 107, 0.24)',
          textMain: '#edf5ef',
          textSub: '#aac2b5',
          accent: '#6ee7b7',
          strong: '#34d399',
          developing: '#fbbf24',
          needs: '#fb7185',
          none: '#6d877a'
        }
      },

      getSnapshot() {
        const sess = typeof getElenchusSession === 'function' ? getElenchusSession() : null;
        const evalReport = typeof evaluateElenchusThinking === 'function' ? evaluateElenchusThinking(sess) : null;
        const liveCodex = typeof getCodexData === 'function'
          ? getCodexData()
          : (typeof global !== 'undefined' && global.ATHENS_INITIAL_CODEX ? global.ATHENS_INITIAL_CODEX : {});
        const codexKeys = liveCodex && typeof liveCodex === 'object' ? Object.keys(liveCodex) : [];
        const codexCount = codexKeys.filter(k => liveCodex[k] && liveCodex[k].unlocked).length;
        const codexTotal = codexKeys.length || 40;
        const log = Array.isArray(state.elenchusLog) ? state.elenchusLog : [];
        const completedSteps = evalReport ? evalReport.completedStepsCount : 0;
        let dims = evalReport && evalReport.dimensions ? Object.assign({}, evalReport.dimensions) : {};
        const hasRealEvalDims = Object.values(dims).some(d => d && d.status && d.status !== 'not_assessed');
        if (!hasRealEvalDims) {
          // 1) Ưu tiên lấy mốc đánh giá 7 chiều gần nhất trong Hồ sơ Tiến bộ (Timeline) nếu có
          const tl = typeof global !== 'undefined' && global.ATHENS_PROGRESS_TIMELINE;
          const hist = tl && typeof tl.getHistory === 'function' ? tl.getHistory() : [];
          const latest = hist.length ? hist[hist.length - 1] : null;
          if (latest && latest.dimensions) {
            dims = Object.assign({}, latest.dimensions);
          } else if (log.length > 0) {
            // 2) Suy luận định tính từ hành trình 5 Hồi đã hoàn thành (không để toàn bộ "Chưa mở")
            const aporiaN = log.filter(x => x.mode === 'aporia').length;
            const refineN = log.filter(x => x.mode === 'refine').length;
            const counterN = log.filter(x => x.mode === 'counter').length;
            dims = {
              clarity: { status: log.length >= 4 ? 'strong' : 'developing' },
              precision: { status: refineN >= 2 ? 'strong' : (log.length >= 2 ? 'developing' : 'not_assessed') },
              assumptions: { status: log.length >= 3 ? 'developing' : 'not_assessed' },
              evidence: { status: codexCount >= 18 ? 'strong' : (codexCount >= 12 ? 'developing' : 'not_assessed') },
              counterargument: { status: (counterN + refineN) >= 3 ? 'strong' : (log.length >= 2 ? 'developing' : 'not_assessed') },
              logic: { status: log.length >= 5 ? 'strong' : (log.length >= 2 ? 'developing' : 'not_assessed') },
              revision: { status: (refineN + aporiaN) >= 2 ? 'strong' : (log.length >= 1 ? 'developing' : 'not_assessed') }
            };
          }
        }

        // Determine archetype qualitatively (no fake numerical scores)
        const aporiaCount = log.filter(x => x.mode === 'aporia').length;
        const refineCount = log.filter(x => x.mode === 'refine').length;
        const counterCount = log.filter(x => x.mode === 'counter').length;
        const strongDims = Object.values(dims).filter(d => d && d.status === 'strong').length;

        let archetype = 'Công Dân Học Viện Akademeia';
        let archetypeSub = 'Khởi đầu hành trình tự vấn theo tinh thần Socrates';
        if (strongDims >= 4) {
          archetype = 'Biện Chứng Gia Sắc Bén';
          archetypeSub = 'Lập luận có định nghĩa, chứng cứ và đối diện phản chứng';
        } else if (refineCount >= 2 || (completedSteps >= 3 && strongDims >= 2)) {
          archetype = 'Người Tinh Chỉnh Khái Niệm';
          archetypeSub = 'Sẵn sàng mài sắc lập trường khi gặp phản ví dụ';
        } else if (aporiaCount >= 2) {
          archetype = 'Người Giữ Aporia Thận Trọng';
          archetypeSub = 'Biết tạm dừng trước giới hạn của tri thức';
        } else if (counterCount >= 2) {
          archetype = 'Nhà Phản Biện Độc Lập';
          archetypeSub = 'Chủ động chất vấn tiền đề ẩn của số đông';
        } else if (log.length > 0 || completedSteps > 0) {
          archetype = 'Người Tự Vấn Đang Lên Đường';
          archetypeSub = 'Đã bước vào các nút thắt tư duy tại Agora & Heliaia';
        }

        // Default quote from user's Act V question -> Elenchus Claim -> Classical Apology quote
        let defaultQuote = '“Một cuộc đời không được tự vấn thì không đáng sống.” — Plato, Apology 38a';
        if (state.act5Question && state.act5Question.trim().length > 4) {
          defaultQuote = '“' + state.act5Question.trim() + '”';
        } else if (sess && sess.steps && sess.steps.CLAIM && sess.steps.CLAIM.inputs && sess.steps.CLAIM.inputs[0] && sess.steps.CLAIM.inputs[0].text) {
          defaultQuote = '“' + sess.steps.CLAIM.inputs[0].text.trim() + '”';
        }

        return {
          codexCount,
          codexTotal,
          journeyCount: log.length,
          completedSteps,
          evalReport,
          dims,
          archetype,
          archetypeSub,
          defaultQuote
        };
      },

      wrapLines(ctx, text, maxWidth, maxLines) {
        const words = String(text || '').trim().split(/\s+/);
        const lines = [];
        let line = '';
        for (let i = 0; i < words.length; i++) {
          const test = line ? line + ' ' + words[i] : words[i];
          if (ctx.measureText(test).width > maxWidth && line) {
            lines.push(line);
            line = words[i];
            if (lines.length >= maxLines - 1) break;
          } else {
            line = test;
          }
        }
        if (line) {
          if (lines.length === maxLines - 1 && ctx.measureText(line).width > maxWidth) {
            while (line.length > 3 && ctx.measureText(line + '…').width > maxWidth) {
              line = line.slice(0, -1);
            }
            line += '…';
          }
          lines.push(line);
        }
        return lines;
      },

      roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.arcTo(x + w, y, x + w, y + h, r);
        ctx.arcTo(x + w, y + h, x, y + h, r);
        ctx.arcTo(x, y + h, x, y, r);
        ctx.arcTo(x, y, x + w, y, r);
        ctx.closePath();
      },

      drawMeanderStrip(ctx, x, y, width, color) {
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 2.5;
        ctx.globalAlpha = 0.55;
        const step = 28;
        const count = Math.floor(width / step);
        const startX = x + (width - count * step) / 2;
        ctx.beginPath();
        for (let i = 0; i < count; i++) {
          const sx = startX + i * step;
          ctx.moveTo(sx, y + 12);
          ctx.lineTo(sx, y);
          ctx.lineTo(sx + 18, y);
          ctx.lineTo(sx + 18, y + 10);
          ctx.lineTo(sx + 8, y + 10);
          ctx.lineTo(sx + 8, y + 5);
          ctx.lineTo(sx + 13, y + 5);
          ctx.moveTo(sx + 18, y + 12);
          ctx.lineTo(sx + step, y + 12);
        }
        ctx.stroke();
        ctx.restore();
      },

      drawParthenonCrest(ctx, cx, y, scale, color) {
        ctx.save();
        ctx.translate(cx, y);
        ctx.scale(scale, scale);
        ctx.fillStyle = color;
        ctx.globalAlpha = 0.92;
        // Pediment triangle
        ctx.beginPath();
        ctx.moveTo(-70, 0);
        ctx.lineTo(0, -24);
        ctx.lineTo(70, 0);
        ctx.closePath();
        ctx.fill();
        // Architrave
        ctx.fillRect(-66, 2, 132, 6);
        // 6 Doric columns
        for (let i = 0; i < 6; i++) {
          const colX = -56 + i * 21.5;
          ctx.fillRect(colX, 10, 8, 34);
        }
        // Stylobate base
        ctx.fillRect(-70, 44, 140, 6);
        ctx.fillRect(-76, 50, 152, 5);
        ctx.restore();
      },

      render() {
        const isStory = this.ratio === 'story';
        const W = 1080;
        const H = isStory ? 1920 : 1080;
        const pal = this.palettes[this.themeKey] || this.palettes.acropolis;
        const snap = this.getSnapshot();

        const authorEl = $('card-author-input');
        const quoteEl = $('card-quote-input');
        const authorName = (authorEl && authorEl.value.trim()) ? authorEl.value.trim() : 'Công dân Athens';
        const customQuote = (quoteEl && quoteEl.value.trim()) ? quoteEl.value.trim() : snap.defaultQuote;

        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // 1. Background gradient
        const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
        bgGrad.addColorStop(0, pal.bgTop);
        bgGrad.addColorStop(0.5, pal.bgMid);
        bgGrad.addColorStop(1, pal.bgBot);
        ctx.fillStyle = bgGrad;
        ctx.fillRect(0, 0, W, H);

        // Ambient museum spotlight glow
        const glow = ctx.createRadialGradient(W * 0.5, H * 0.22, 40, W * 0.5, H * 0.22, W * 0.72);
        glow.addColorStop(0, pal.goldDim);
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.fillRect(0, 0, W, H);

        // Subtle Parthenon silhouette at bottom background
        ctx.save();
        ctx.globalAlpha = 0.08;
        this.drawParthenonCrest(ctx, W * 0.5, H - (isStory ? 230 : 145), isStory ? 3.2 : 2.3, pal.gold);
        ctx.restore();

        // 2. Outer double museum border
        const pad = 42;
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 3;
        this.roundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 28);
        ctx.stroke();

        ctx.strokeStyle = pal.panelBorder;
        ctx.lineWidth = 1.5;
        this.roundRect(ctx, pad + 12, pad + 12, W - (pad + 12) * 2, H - (pad + 12) * 2, 20);
        ctx.stroke();

        // Greek Meander strips top & bottom
        this.drawMeanderStrip(ctx, pad + 42, pad + 26, W - (pad + 42) * 2, pal.gold);
        this.drawMeanderStrip(ctx, pad + 42, H - pad - 40, W - (pad + 42) * 2, pal.gold);

        // 3. Header Crest & Title
        let y = isStory ? 132 : 104;
        this.drawParthenonCrest(ctx, W / 2, y, isStory ? 0.95 : 0.72, pal.gold);
        y += isStory ? 84 : 62;

        ctx.textAlign = 'center';
        ctx.fillStyle = pal.gold;
        ctx.font = `700 ${isStory ? 24 : 19}px "Noto Serif", "Times New Roman", serif`;
        ctx.fillText('ATHENS STUDIO · 399 TCN', W / 2, y);

        y += isStory ? 48 : 38;
        ctx.fillStyle = pal.textMain;
        ctx.font = `700 ${isStory ? 44 : 34}px "Noto Serif", "Times New Roman", serif`;
        ctx.fillText('THẺ TƯ DUY SOCRATIC', W / 2, y);

        // Author & Date pill
        y += isStory ? 44 : 34;
        const dateStr = new Date().toLocaleDateString('vi-VN');
        ctx.fillStyle = pal.textSub;
        ctx.font = `600 ${isStory ? 24 : 19}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillText(`${authorName}  •  ${dateStr}`, W / 2, y);

        // 4. Archetype Banner
        y += isStory ? 42 : 24;
        const archBoxH = isStory ? 148 : 108;
        const boxX = 92;
        const boxW = W - boxX * 2;
        ctx.fillStyle = pal.panelBg;
        this.roundRect(ctx, boxX, y, boxW, archBoxH, 22);
        ctx.fill();
        ctx.strokeStyle = pal.panelBorder;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = pal.goldSoft;
        ctx.font = `700 ${isStory ? 20 : 16}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillText('PHONG CÁCH TỰ VẤN HIỆN TẠI', W / 2, y + (isStory ? 42 : 31));

        ctx.fillStyle = pal.gold;
        ctx.font = `700 ${isStory ? 38 : 30}px "Noto Serif", "Times New Roman", serif`;
        ctx.fillText(snap.archetype, W / 2, y + (isStory ? 92 : 68));

        ctx.fillStyle = pal.textSub;
        ctx.font = `italic ${isStory ? 22 : 17}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
        ctx.fillText(snap.archetypeSub, W / 2, y + (isStory ? 128 : 94));

        // 5. Featured Quote / Thesis Card
        y += archBoxH + (isStory ? 36 : 22);
        const quoteFontSize = isStory ? 31 : 24;
        ctx.font = `italic ${quoteFontSize}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
        const qLines = this.wrapLines(ctx, customQuote, boxW - 88, isStory ? 5 : 3);
        const lineH = isStory ? 44 : 33;
        const quoteBoxH = Math.max(isStory ? 220 : 140, qLines.length * lineH + (isStory ? 92 : 64));

        ctx.fillStyle = pal.panelBg;
        this.roundRect(ctx, boxX, y, boxW, quoteBoxH, 22);
        ctx.fill();
        ctx.strokeStyle = pal.gold;
        ctx.lineWidth = 1.6;
        ctx.stroke();

        // Decorative opening quote mark
        ctx.fillStyle = pal.gold;
        ctx.globalAlpha = 0.25;
        ctx.font = `700 ${isStory ? 96 : 72}px "Noto Serif", "Times New Roman", serif`;
        ctx.textAlign = 'left';
        ctx.fillText('“', boxX + 24, y + (isStory ? 76 : 56));
        ctx.globalAlpha = 1;

        ctx.textAlign = 'center';
        ctx.fillStyle = pal.textMain;
        ctx.font = `italic ${quoteFontSize}px "Be Vietnam Pro", "Segoe UI", system-ui, sans-serif`;
        const qStartY = y + (quoteBoxH - (qLines.length - 1) * lineH) / 2 + 8;
        qLines.forEach((ln, idx) => {
          ctx.fillText(ln, W / 2, qStartY + idx * lineH);
        });

        // 6. 3 Metric Pills (Codex / Hành trình / Elenchus)
        y += quoteBoxH + (isStory ? 36 : 22);
        const statH = isStory ? 124 : 90;
        const gap = 18;
        const statW = (boxW - gap * 2) / 3;
        const stats = [
          { label: 'CODEX SỬ LIỆU', val: `${snap.codexCount}/${snap.codexTotal}`, sub: 'Mục từ đã mở' },
          { label: 'KỊCH BẢN 5 HỒI', val: `${snap.journeyCount}/7`, sub: 'Nút thắt đã qua' },
          { label: 'ELENCHUS', val: `${snap.completedSteps}/7`, sub: 'Bước truy vấn' }
        ];
        stats.forEach((st, i) => {
          const sx = boxX + i * (statW + gap);
          ctx.fillStyle = pal.panelBg;
          this.roundRect(ctx, sx, y, statW, statH, 18);
          ctx.fill();
          ctx.strokeStyle = pal.panelBorder;
          ctx.lineWidth = 1.5;
          ctx.stroke();

          ctx.textAlign = 'center';
          ctx.fillStyle = pal.goldSoft;
          ctx.font = `700 ${isStory ? 16 : 13}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
          ctx.fillText(st.label, sx + statW / 2, y + (isStory ? 34 : 25));

          ctx.fillStyle = pal.textMain;
          ctx.font = `700 ${isStory ? 42 : 32}px "Noto Serif", "Times New Roman", serif`;
          ctx.fillText(st.val, sx + statW / 2, y + (isStory ? 82 : 60));

          ctx.fillStyle = pal.textSub;
          ctx.font = `500 ${isStory ? 17 : 13}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
          ctx.fillText(st.sub, sx + statW / 2, y + (isStory ? 108 : 80));
        });

        // 7. 7-Dimension Qualitative Thinking Strip
        y += statH + (isStory ? 38 : 22);
        const dimMeta = [
          ['clarity', 'Rõ ràng luận đề'],
          ['conceptual_precision', 'Chính xác khái niệm'],
          ['assumption_awareness', 'Nhận diện giả định'],
          ['evidence_quality', 'Chất lượng chứng cứ'],
          ['counterargument', 'Đối diện phản chứng'],
          ['logical_validity', 'Hợp lệ logic'],
          ['intellectual_revision', 'Tự điều chỉnh']
        ];
        const statusLabel = (st) => {
          if (st === 'strong') return { text: 'Vững', color: pal.strong, pct: 1.0 };
          if (st === 'developing') return { text: 'Đang rèn', color: pal.developing, pct: 0.65 };
          if (st === 'needs_work') return { text: 'Cần soi lại', color: pal.needs, pct: 0.35 };
          return { text: 'Chưa mở', color: pal.none, pct: 0.14 };
        };

        const dimBoxH = isStory ? 520 : 216;
        ctx.fillStyle = pal.panelBg;
        this.roundRect(ctx, boxX, y, boxW, dimBoxH, 22);
        ctx.fill();
        ctx.strokeStyle = pal.panelBorder;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.textAlign = 'center';
        ctx.fillStyle = pal.goldSoft;
        ctx.font = `700 ${isStory ? 20 : 15}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillText('BẢN ĐỒ TƯ DUY 7 CHIỀU (ĐỊNH TÍNH · KHÔNG CHẤM ĐIỂM SỐ)', W / 2, y + (isStory ? 44 : 30));

        if (isStory) {
          dimMeta.forEach(([key, label], idx) => {
            const ry = y + 84 + idx * 60;
            const info = statusLabel(snap.dims[key] ? snap.dims[key].status : 'insufficient_data');
            ctx.textAlign = 'left';
            ctx.fillStyle = pal.textMain;
            ctx.font = '600 22px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(label, boxX + 36, ry + 18);

            // Bar track
            const barX = boxX + 340;
            const barW = 355;
            const barH = 14;
            ctx.fillStyle = 'rgba(255,255,255,0.09)';
            this.roundRect(ctx, barX, ry + 5, barW, barH, 7);
            ctx.fill();

            ctx.fillStyle = info.color;
            this.roundRect(ctx, barX, ry + 5, Math.max(22, barW * info.pct), barH, 7);
            ctx.fill();

            ctx.textAlign = 'right';
            ctx.fillStyle = info.color;
            ctx.font = '700 20px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(info.text, boxX + boxW - 36, ry + 18);
          });
        } else {
          // Compact 2-column grid for 1:1 Square card
          const colW = (boxW - 72) / 2;
          dimMeta.forEach(([key, label], idx) => {
            const col = idx < 4 ? 0 : 1;
            const row = idx < 4 ? idx : idx - 4;
            const rx = boxX + 28 + col * (colW + 16);
            const ry = y + 58 + row * 38;
            const info = statusLabel(snap.dims[key] ? snap.dims[key].status : 'insufficient_data');
            ctx.fillStyle = info.color;
            ctx.beginPath();
            ctx.arc(rx + 8, ry + 8, 6, 0, Math.PI * 2);
            ctx.fill();

            ctx.textAlign = 'left';
            ctx.fillStyle = pal.textMain;
            ctx.font = '600 17px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(label, rx + 24, ry + 14);

            ctx.textAlign = 'right';
            ctx.fillStyle = info.color;
            ctx.font = '700 16px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
            ctx.fillText(info.text, rx + colW - 8, ry + 14);
          });
        }

        // 8. Footer Branding
        ctx.textAlign = 'center';
        ctx.fillStyle = pal.gold;
        ctx.font = `700 ${isStory ? 22 : 17}px "Noto Serif", "Times New Roman", serif`;
        ctx.fillText('ATHENS 5.1 · Academic Integrity Edition', W / 2, H - pad - (isStory ? 92 : 66));

        ctx.fillStyle = pal.textSub;
        ctx.font = `500 ${isStory ? 19 : 15}px -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif`;
        ctx.fillText('Thử sức đối thoại cùng Socrates tại ATHENS Studio', W / 2, H - pad - (isStory ? 58 : 44));

        // Update preview <img> & Blob
        this.lastDataUrl = canvas.toDataURL('image/png');
        const imgEl = $('card-preview-img');
        if (imgEl) imgEl.src = this.lastDataUrl;
        canvas.toBlob((blob) => { this.lastBlob = blob; }, 'image/png');
      },

      syncButtons() {
        document.querySelectorAll('.card-ratio-btn').forEach(btn => {
          const active = btn.dataset.cardRatio === this.ratio;
          btn.className = active
            ? 'card-ratio-btn py-2 px-2 rounded-lg bg-[#d4af37] text-[#0b0e17] font-bold text-xs cursor-pointer'
            : 'card-ratio-btn py-2 px-2 rounded-lg bg-[#141c2f] text-[#cbd5e1] border border-white/15 font-semibold text-xs cursor-pointer';
        });
        document.querySelectorAll('.card-theme-btn').forEach(btn => {
          const active = btn.dataset.cardTheme === this.themeKey;
          btn.style.borderColor = active ? '#e3be68' : 'rgba(255,255,255,0.15)';
          btn.style.boxShadow = active ? '0 0 0 1px #e3be68' : 'none';
        });
      },

      open() {
        this.themeKey = ['acropolis', 'terracotta', 'olive'].includes(state.colorTheme) ? state.colorTheme : 'acropolis';
        const snap = this.getSnapshot();
        const quoteEl = $('card-quote-input');
        if (quoteEl && !quoteEl.dataset.userEdited) {
          quoteEl.value = snap.defaultQuote;
        }
        this.syncButtons();
        this.render();
        openModal('modal-card');
      },

      async shareOrSave() {
        const fname = `ATHENS-The-Tu-Duy-${this.ratio === 'story' ? 'Story-9x16' : 'Vuong-1x1'}.png`;
        try {
          let blob = this.lastBlob;
          if (!blob && this.lastDataUrl) {
            const res = await fetch(this.lastDataUrl);
            blob = await res.blob();
          }
          if (blob && navigator.share && navigator.canShare) {
            const file = new File([blob], fname, { type: 'image/png' });
            if (navigator.canShare({ files: [file] })) {
              await navigator.share({
                files: [file],
                title: 'Thẻ Tư Duy Socratic — ATHENS 399 TCN',
                text: 'Hồ sơ tự vấn Socratic của mình tại ATHENS Studio 🏛️'
              });
              showQuickToast('Đã mở bảng Chia sẻ / Lưu vào Ảnh!');
              return;
            }
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
        this.download();
      },

      download() {
        if (!this.lastDataUrl) this.render();
        const fname = `ATHENS-The-Tu-Duy-${this.ratio === 'story' ? 'Story-9x16' : 'Vuong-1x1'}.png`;
        const a = document.createElement('a');
        a.href = this.lastDataUrl;
        a.download = fname;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showQuickToast('Đã xuất ảnh PNG! Trên iPhone bạn cũng có thể nhấn giữ ảnh để Lưu vào Ảnh.');
      },

      bindEvents() {
        const openers = ['btn-title-card', 'btn-audit-card', 'btn-complete-card', 'btn-ai-card'];
        openers.forEach(id => {
          const el = $(id);
          if (el) el.addEventListener('click', () => {
            if (id === 'btn-audit-card') closeModal('modal-audit');
            if (id === 'btn-ai-card') closeModal('modal-ai');
            this.open();
          });
        });
        if ($('close-card')) $('close-card').addEventListener('click', () => closeModal('modal-card'));
        if ($('modal-card')) $('modal-card').addEventListener('click', (e) => { if (e.target === $('modal-card')) closeModal('modal-card'); });

        document.querySelectorAll('.card-ratio-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            this.ratio = btn.dataset.cardRatio || 'story';
            this.syncButtons();
            this.render();
          });
        });
        document.querySelectorAll('.card-theme-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            this.themeKey = btn.dataset.cardTheme || 'acropolis';
            this.syncButtons();
            this.render();
          });
        });
        if ($('card-author-input')) $('card-author-input').addEventListener('input', () => this.render());
        if ($('card-quote-input')) $('card-quote-input').addEventListener('input', (e) => {
          e.target.dataset.userEdited = '1';
          this.render();
        });
        if ($('btn-card-share')) $('btn-card-share').addEventListener('click', () => this.shareOrSave());
        if ($('btn-card-download')) $('btn-card-download').addEventListener('click', () => this.download());
      }
    };

    return ThinkingCardEngine;
  };
})(typeof window !== 'undefined' ? window : globalThis);
