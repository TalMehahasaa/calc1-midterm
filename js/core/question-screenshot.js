// =========================================================================
// Question Screenshot & Clipboard Copy Utility
// Renders an exercise (.question-box + options/proof lines if present) to PNG
// and copies it to the system clipboard (Universal Clipboard -> iPad).
// =========================================================================
(function () {
  'use strict';

  function getSurfaceBg() {
    const cs = getComputedStyle(document.documentElement);
    const val = cs.getPropertyValue('--surface').trim();
    if (val) return val;
    return document.documentElement.getAttribute('data-theme') === 'dark' ? '#1e2028' : '#ffffff';
  }

  function buildOffscreenCapture(qBox) {
    const cardPrompt = qBox.closest('.card-prompt');
    const container = cardPrompt ? cardPrompt.parentElement : null;
    const refEl = cardPrompt || qBox;
    const rect = refEl.getBoundingClientRect();
    const captureWidth = Math.max(320, Math.round(rect.width || 640));

    const stage = document.createElement('div');
    stage.className = 'screenshot-capture-stage';
    stage.setAttribute('dir', 'rtl');
    stage.style.width = `${captureWidth + 36}px`;
    stage.style.background = getSurfaceBg();

    // Clone question-box and strip the copy button itself
    const qClone = qBox.cloneNode(true);
    qClone.querySelectorAll('[data-screenshot-ignore]').forEach(el => el.remove());
    qClone.style.minHeight = 'auto';
    qClone.style.paddingInlineEnd = '1.15rem';
    stage.appendChild(qClone);

    // Include MCQ options or Proof Bug Hunt lines when present alongside this question
    if (container) {
      const mcq = container.querySelector('.mcq-options');
      const revealedMcq = container.querySelector('.mcq-feedback-options');
      if (mcq) {
        const mcqClone = mcq.cloneNode(true);
        mcqClone.querySelectorAll('.elim-btn').forEach(el => el.remove());
        mcqClone.querySelectorAll('.mcq-opt-btn').forEach(btn => {
          btn.classList.remove('eliminated', 'is-selected', 'is-correct', 'is-wrong');
        });
        stage.appendChild(mcqClone);
      } else if (revealedMcq) {
        const options = revealedMcq.cloneNode(true);
        options.querySelectorAll('.mcq-feedback-label, .mcq-feedback-reason').forEach(el => el.remove());
        options.querySelectorAll('.mcq-feedback-option').forEach(option => option.classList.remove('is-correct', 'is-wrong'));
        stage.appendChild(options);
      } else {
        const proof = container.querySelector('.proof-lines');
        if (proof) {
          const proofClone = proof.cloneNode(true);
          proofClone.querySelectorAll('.proof-line-btn').forEach(btn => {
            btn.classList.remove('is-bug-reveal', 'is-wrong-pick', 'is-correct-pick', 'is-selected');
          });
          stage.appendChild(proofClone);
        }
      }
    }

    // Ensure KaTeX fraction lines stay visible in html2canvas
    stage.querySelectorAll('.katex .frac-line').forEach(line => {
      line.style.minHeight = '1px';
    });

    document.body.appendChild(stage);
    return stage;
  }

  async function renderStageToPngBlob(stage) {
    if (typeof window.html2canvas !== 'function') {
      throw new Error('html2canvas is not loaded');
    }
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch (_) {
        // Ignore font readiness errors
      }
    }

    const scale = Math.min(3, Math.max(2, window.devicePixelRatio || 2));
    const canvas = await window.html2canvas(stage, {
      backgroundColor: getSurfaceBg(),
      scale,
      useCORS: true,
      logging: false
    });

    return new Promise((resolve, reject) => {
      canvas.toBlob(blob => {
        if (blob) resolve(blob);
        else reject(new Error('Failed to encode PNG blob'));
      }, 'image/png');
    });
  }

  function downloadBlobFallback(blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `question-${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  function flashCopiedState(btn) {
    if (!btn || !window.CalcIcons) return;
    btn.classList.add('is-copied');
    btn.innerHTML = window.CalcIcons.svg('check', { size: 15 });
    clearTimeout(btn._copyResetTimer);
    btn._copyResetTimer = setTimeout(() => {
      btn.classList.remove('is-copied');
      btn.innerHTML = window.CalcIcons.svg('copy', { size: 15 });
    }, 1600);
  }

  function notify(msg) {
    if (window.CalcUtils && typeof window.CalcUtils.showToast === 'function') {
      window.CalcUtils.showToast(msg);
    }
  }

  async function copyQuestionScreenshot(qBox, btn) {
    if (!qBox || btn.dataset.copying === '1') return;
    btn.dataset.copying = '1';
    btn.classList.add('is-copying');

    const stage = buildOffscreenCapture(qBox);
    const blobPromise = renderStageToPngBlob(stage);

    try {
      const canAsyncClipboard =
        typeof window.ClipboardItem === 'function' &&
        navigator.clipboard &&
        typeof navigator.clipboard.write === 'function';

      if (canAsyncClipboard) {
        try {
          // Pass Promise<Blob> directly inside click gesture for Safari compatibility
          await navigator.clipboard.write([
            new window.ClipboardItem({ 'image/png': blobPromise })
          ]);
          await blobPromise;
          flashCopiedState(btn);
          notify('צילום השאלה הועתק ללוח');
          return;
        } catch (_) {
          // Fallback: resolve blob first, then try clipboard or file download
          const blob = await blobPromise;
          try {
            await navigator.clipboard.write([
              new window.ClipboardItem({ 'image/png': blob })
            ]);
            flashCopiedState(btn);
            notify('צילום השאלה הועתק ללוח');
            return;
          } catch (_err2) {
            downloadBlobFallback(blob);
            flashCopiedState(btn);
            notify('התמונה הורדה (העתקה ישירה ללוח דורשת HTTPS)');
            return;
          }
        }
      }

      const blob = await blobPromise;
      downloadBlobFallback(blob);
      flashCopiedState(btn);
      notify('התמונה הורדה למכשיר');
    } catch (err) {
      console.warn('Screenshot copy failed:', err);
      notify('לא ניתן היה לצלם את השאלה כרגע');
    } finally {
      stage.remove();
      btn.dataset.copying = '0';
      btn.classList.remove('is-copying');
    }
  }

  function attachCopyButtons(root) {
    const scope = root || document;
    if (!window.CalcIcons) return;

    scope.querySelectorAll('.question-box').forEach(qBox => {
      if (qBox.querySelector('.question-copy-btn')) return;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'question-copy-btn';
      btn.setAttribute('data-screenshot-ignore', 'true');
      btn.setAttribute('title', 'העתק צילום מסך של השאלה');
      btn.setAttribute('aria-label', 'העתק צילום מסך של השאלה');
      btn.innerHTML = window.CalcIcons.svg('copy', { size: 15 });

      btn.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        copyQuestionScreenshot(qBox, btn);
      });

      qBox.appendChild(btn);
    });
  }

  window.CalcScreenshot = {
    attachCopyButtons,
    copyQuestionScreenshot
  };
})();
