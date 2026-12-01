/**
 * ATHENS Studio — Hồ Sơ Tiến Bộ Theo Thời Gian (Longitudinal Progress Timeline)
 * Giai đoạn 4: Lưu các mốc đánh giá 7 chiều qua nhiều phiên và phân tích xu hướng tiến bộ.
 */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'athens_progress_timeline_v1';
  const MAX_ENTRIES = 50;
  const DIM_KEYS = [
    'clarity',
    'logical_validity',
    'evidence_quality',
    'counterargument',
    'conceptual_precision',
    'epistemic_calibration',
    'intellectual_revision'
  ];

  function safeReadStorage() {
    try {
      if (typeof localStorage === 'undefined') return [];
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function safeWriteStorage(items) {
    try {
      if (typeof localStorage === 'undefined') return false;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items.slice(-MAX_ENTRIES)));
      return true;
    } catch {
      return false;
    }
  }

  function normalizeIsoTimestamp(val) {
    if (typeof val === 'string' && val.trim()) {
      const ms = Date.parse(val);
      if (Number.isFinite(ms)) return new Date(ms).toISOString();
    }
    return new Date().toISOString();
  }

  function normalizeEntry(raw) {
    if (!raw || typeof raw !== 'object') return null;
    const dims = {};
    DIM_KEYS.forEach((k) => {
      const val = raw.dimensions && raw.dimensions[k];
      dims[k] = ['strong', 'developing', 'needs_work', 'insufficient_data'].includes(val)
        ? val
        : 'insufficient_data';
    });
    const strongCount = DIM_KEYS.filter((k) => dims[k] === 'strong').length;
    const evaluatedCount = DIM_KEYS.filter((k) => dims[k] !== 'insufficient_data').length;
    return {
      id: typeof raw.id === 'string' && raw.id ? raw.id : `snap_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      recordedAt: normalizeIsoTimestamp(raw.recordedAt),
      topic: String(raw.topic || 'Phiên Elenchus').slice(0, 140),
      caseId: String(raw.caseId || 'socrates').slice(0, 40),
      completedSteps: Math.max(0, Math.min(7, Number(raw.completedSteps) || 0)),
      evaluatedDims: evaluatedCount,
      strongDims: strongCount,
      fallacyCount: Math.max(0, Number(raw.fallacyCount) || 0),
      counterexampleTier: String(raw.counterexampleTier || 'insufficient'),
      dimensions: dims
    };
  }

  const ProgressTimeline = {
    STORAGE_KEY,

    getHistory() {
      return safeReadStorage().map(normalizeEntry).filter(Boolean);
    },

    recordFromEvalReport(evalReport, meta = {}) {
      if (!evalReport || !evalReport.dimensions) return null;
      const dims = {};
      DIM_KEYS.forEach((k) => {
        dims[k] = (evalReport.dimensions[k] && evalReport.dimensions[k].status) || 'insufficient_data';
      });
      const entry = normalizeEntry({
        id: `snap_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        recordedAt: evalReport.generatedAt || new Date().toISOString(),
        topic: meta.topic || evalReport.topic || 'Phiên Elenchus',
        caseId: meta.caseId || 'socrates',
        completedSteps: evalReport.completedStepsCount || 0,
        fallacyCount: Array.isArray(evalReport.fallaciesDetected) ? evalReport.fallaciesDetected.length : 0,
        counterexampleTier: (evalReport.counterexampleAudit && evalReport.counterexampleAudit.tier) || 'insufficient',
        dimensions: dims
      });
      const list = this.getHistory();
      list.push(entry);
      const trimmed = list.slice(-MAX_ENTRIES);
      safeWriteStorage(trimmed);
      return entry;
    },

    importHistory(rawList) {
      if (!Array.isArray(rawList)) return this.getHistory();
      const existing = this.getHistory();
      const map = new Map();
      existing.forEach((item) => map.set(item.id, item));
      rawList.map(normalizeEntry).filter(Boolean).forEach((item) => {
        map.set(item.id, item);
      });
      const merged = Array.from(map.values())
        .sort((a, b) => {
          const diff = Date.parse(a.recordedAt) - Date.parse(b.recordedAt);
          return Number.isFinite(diff) && diff !== 0
            ? diff
            : String(a.recordedAt).localeCompare(String(b.recordedAt));
        })
        .slice(-MAX_ENTRIES);
      safeWriteStorage(merged);
      return merged;
    },

    clearHistory() {
      safeWriteStorage([]);
    },

    computeTrendSummary(history = null) {
      const list = Array.isArray(history) ? history : this.getHistory();
      if (list.length === 0) {
        return {
          totalSessions: 0,
          latestStrongDims: 0,
          strongDelta: 0,
          fallacyDelta: 0,
          bestDimension: null,
          summaryText: 'Chưa có mốc tiến bộ nào được ghi nhận. Hoàn thành các bước trong Phòng Elenchus rồi bấm “Lưu mốc tiến bộ” để bắt đầu theo dõi.'
        };
      }
      const first = list[0];
      const latest = list[list.length - 1];
      const strongDelta = latest.strongDims - first.strongDims;
      const fallacyDelta = latest.fallacyCount - first.fallacyCount;

      const dimCounts = {};
      DIM_KEYS.forEach((k) => {
        dimCounts[k] = list.filter((e) => e.dimensions[k] === 'strong').length;
      });
      const sortedDims = Object.entries(dimCounts).sort((a, b) => b[1] - a[1]);
      const bestDimension = sortedDims[0] && sortedDims[0][1] > 0 ? sortedDims[0][0] : null;

      let summaryText = `Đã ghi nhận ${list.length} mốc đánh giá. Phiên gần nhất đạt ${latest.strongDims}/7 chiều Vững`;
      if (list.length >= 2) {
        if (strongDelta > 0) summaryText += ` (tăng +${strongDelta} chiều Vững so với phiên đầu)`;
        else if (strongDelta < 0) summaryText += ` (giảm ${Math.abs(strongDelta)} chiều Vững so với phiên đầu — có thể do đề tài khó hơn)`;
        else summaryText += ' (ổn định so với phiên đầu)';
      }
      summaryText += '.';

      return {
        totalSessions: list.length,
        latestStrongDims: latest.strongDims,
        strongDelta,
        fallacyDelta,
        bestDimension,
        summaryText
      };
    },

    /**
     * Phương án 2: Gợi ý luyện tập thích ứng & Ôn tập ngắt quãng (Spaced Repetition)
     * dựa trên 1–2 chiều điểm thấp nhất của Radar 7 chiều gần nhất.
     */
    getAdaptiveRecommendation(scenariosList = [], nowMs = Date.now()) {
      const list = this.getHistory();
      const dimLabels = {
        clarity: 'Độ rõ ràng lập luận',
        logical_validity: 'Tính hợp lệ logic',
        evidence_quality: 'Chất lượng bằng chứng',
        counterargument: 'Phản ví dụ & Phản biện',
        conceptual_precision: 'Độ chính xác khái niệm',
        epistemic_calibration: 'Hiệu chỉnh nhận thức',
        intellectual_revision: 'Sửa đổi lập trường có lý do'
      };
      const dimDrills = {
        clarity: 'Tách rõ luận đề chính khỏi lý do bổ trợ trong 2 câu ngắn, tránh gộp nhiều mệnh đề mơ hồ.',
        logical_validity: 'Kiểm tra xem kết luận có thực sự suy ra từ tiền đề hay đang ẩn chứa giả định chưa chứng minh.',
        evidence_quality: 'Bổ sung ít nhất 1 dữ kiện, nguồn đối chiếu hoặc cơ chế nhân quả cụ thể thay vì khẳng định chung.',
        counterargument: 'Chủ động tìm 1 trường hợp biên (edge case) làm luận đề ban đầu bị sai hoặc quá rộng.',
        conceptual_precision: 'Định nghĩa lại từ khóa trung tâm bằng tiêu chí phân biệt thay vì dùng từ đồng nghĩa vòng tròn.',
        epistemic_calibration: 'Đặt phạm vi điều kiện rõ ràng (“trong trường hợp…”, “ngoại trừ…”) thay vì tuyệt đối hóa.',
        intellectual_revision: 'Ở Bước 7, nêu rõ điểm nào được giữ lại và điểm nào buộc phải thu hẹp sau khi gặp phản ví dụ.'
      };
      const dimScenarioMap = {
        clarity: ['sc_free_speech_harm', 'sc_majority_justice'],
        logical_validity: ['sc_correlation_science', 'sc_ai_blackbox'],
        evidence_quality: ['sc_viral_consensus', 'sc_correlation_science'],
        counterargument: ['sc_majority_justice', 'sc_authority_vs_evidence'],
        conceptual_precision: ['sc_meritocracy_fairness', 'sc_free_speech_harm'],
        epistemic_calibration: ['sc_authority_vs_evidence', 'sc_ai_blackbox'],
        intellectual_revision: ['sc_ai_authorship', 'sc_meritocracy_fairness']
      };
      const rankScore = { needs_work: 0, developing: 1, insufficient_data: 2, strong: 3 };

      if (!list.length) {
        const fallbackSc = Array.isArray(scenariosList) && scenariosList.length ? scenariosList[0] : null;
        return {
          hasData: false,
          weakestDims: [],
          recommendedScenario: fallbackSc,
          microDrill: 'Hoàn thành phiên Elenchus 7 bước đầu tiên và lưu mốc để hệ thống cá nhân hóa lộ trình luyện tập.',
          srs: {
            intervalDays: 3,
            daysSinceLast: 0,
            nextReviewIso: new Date(nowMs + 3 * 86400000).toISOString(),
            isReviewDue: false,
            message: 'Chưa có mốc ôn tập — hãy hoàn thành phiên đầu tiên.'
          }
        };
      }

      const latest = list[list.length - 1];
      const ranked = DIM_KEYS
        .map((k) => ({
          key: k,
          label: dimLabels[k] || k,
          status: (latest.dimensions && latest.dimensions[k]) || 'insufficient_data',
          score: rankScore[(latest.dimensions && latest.dimensions[k]) || 'insufficient_data'] ?? 2,
          drill: dimDrills[k] || ''
        }))
        .sort((a, b) => a.score - b.score);

      const weakestDims = ranked.filter((d) => d.status !== 'strong').slice(0, 2);
      const primaryWeak = weakestDims[0] || ranked[0];

      // Chọn tình huống phù hợp nhất từ scenariosList
      let recommendedScenario = null;
      if (Array.isArray(scenariosList) && scenariosList.length) {
        const preferredIds = dimScenarioMap[primaryWeak.key] || [];
        for (const sid of preferredIds) {
          const hit = scenariosList.find((s) => s && s.id === sid);
          if (hit) { recommendedScenario = hit; break; }
        }
        if (!recommendedScenario) {
          recommendedScenario = scenariosList[0];
        }
      }

      // Tính lịch ôn tập ngắt quãng (Spaced Repetition)
      const intervalDays = primaryWeak.status === 'needs_work'
        ? 3
        : (primaryWeak.status === 'developing' ? 7 : 14);
      const lastMs = Date.parse(latest.recordedAt) || nowMs;
      const daysSinceLast = Math.max(0, Math.floor((nowMs - lastMs) / 86400000));
      const nextReviewMs = lastMs + intervalDays * 86400000;
      const isReviewDue = daysSinceLast >= intervalDays;
      const daysRemaining = Math.max(0, intervalDays - daysSinceLast);
      const srsMessage = isReviewDue
        ? `⏰ Đã qua ${daysSinceLast} ngày từ phiên gần nhất — đến hạn ôn tập củng cố chiều “${primaryWeak.label}”.`
        : `📅 Lịch ôn tập ngắt quãng: quay lại luyện chiều “${primaryWeak.label}” sau ${daysRemaining === 0 ? intervalDays : daysRemaining} ngày nữa (chu kỳ ${intervalDays} ngày).`;

      return {
        hasData: true,
        weakestDims,
        recommendedScenario,
        microDrill: primaryWeak.drill,
        srs: {
          intervalDays,
          daysSinceLast,
          nextReviewIso: new Date(nextReviewMs).toISOString(),
          isReviewDue,
          message: srsMessage
        }
      };
    },

    buildRadarChartSvg(history = null) {
      const list = Array.isArray(history) ? history : this.getHistory();
      if (!list.length) return '';
      const scoreMap = { insufficient_data: 0, needs_work: 1, developing: 2, strong: 3 };
      const shortLabels = [
        'Rõ ràng',
        'Logic',
        'Bằng chứng',
        'Phản biện',
        'Khái niệm',
        'Hiệu chỉnh',
        'Sửa đổi'
      ];
      const cx = 190;
      const cy = 150;
      const maxR = 92;
      const n = DIM_KEYS.length;

      function pt(idx, level) {
        const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / n;
        const r = (Math.max(0, Math.min(3, level)) / 3) * maxR;
        return [+(cx + r * Math.cos(angle)).toFixed(1), +(cy + r * Math.sin(angle)).toFixed(1)];
      }

      const rings = [1, 2, 3].map((lvl) => {
        const pts = DIM_KEYS.map((_, i) => pt(i, lvl).join(',')).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.22)" stroke-width="1" />`;
      }).join('');

      const axes = DIM_KEYS.map((_, i) => {
        const [x, y] = pt(i, 3);
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const lx = +(cx + (maxR + 20) * Math.cos(angle)).toFixed(1);
        const ly = +(cy + (maxR + 18) * Math.sin(angle) + 4).toFixed(1);
        const anchor = Math.abs(Math.cos(angle)) < 0.2 ? 'middle' : (Math.cos(angle) > 0 ? 'start' : 'end');
        return `<line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.2)" stroke-width="1" /><text x="${lx}" y="${ly}" text-anchor="${anchor}" fill="#cbd5e1" font-size="11" font-weight="600">${shortLabels[i]}</text>`;
      }).join('');

      const latest = list[list.length - 1];
      const latestPts = DIM_KEYS.map((k, i) => pt(i, scoreMap[latest.dimensions[k]] || 0));
      const latestPoly = `<polygon points="${latestPts.map((p) => p.join(',')).join(' ')}" fill="rgba(16,185,129,0.28)" stroke="#34d399" stroke-width="2" />` +
        latestPts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.2" fill="#34d399" />`).join('');

      let firstPoly = '';
      let legend = '<span class="inline-flex items-center gap-1.5 text-[11px] text-emerald-200"><span style="display:inline-block;width:10px;height:10px;border-radius:2px;background:#34d399;"></span>Phiên gần nhất</span>';
      if (list.length >= 2) {
        const first = list[0];
        const firstPts = DIM_KEYS.map((k, i) => pt(i, scoreMap[first.dimensions[k]] || 0));
        firstPoly = `<polygon points="${firstPts.map((p) => p.join(',')).join(' ')}" fill="rgba(212,175,55,0.12)" stroke="#d4af37" stroke-width="1.5" stroke-dasharray="4 3" />`;
        legend = '<span class="inline-flex items-center gap-1.5 text-[11px] text-[#f3d98b]"><span style="display:inline-block;width:12px;height:2px;border-top:2px dashed #d4af37;"></span>Phiên đầu</span>' + legend;
      }

      return `<div class="mt-3 pt-3 border-t border-white/10 flex flex-col items-center gap-1.5"><svg viewBox="0 0 380 300" width="100%" style="max-width:360px;height:auto;" role="img" aria-label="Biểu đồ Radar 7 chiều tư duy Socratic">${rings}${axes}${firstPoly}${latestPoly}</svg><div class="flex flex-wrap items-center justify-center gap-4">${legend}<span class="text-[10px] text-slate-400">Thang 0–3 (Chưa đủ dữ liệu → Vững)</span></div></div>`;
    }
  };

  global.ATHENS_PROGRESS_TIMELINE = ProgressTimeline;
})(typeof window !== 'undefined' ? window : globalThis);
