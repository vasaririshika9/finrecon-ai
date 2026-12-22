// FinRecon AI — Accessible 3D Coverflow Gallery for Exception Review
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import StatusBadge from './StatusBadge';
import { usePrefersReducedMotion } from '../hooks/usePrefersReducedMotion';
import { useViewportWidth } from '../hooks/useViewportWidth';
import { formatMoney, formatDifference, getOneSentenceReason } from '../utils/format';

export default function CoverflowGallery({
  items = [],
  renderCard,
  cardWidth = 340,
  cardHeight = 250,
  gap = 28,
  tilt = 32,
  perspective = 1100,
  depthOffset = 120,
  sideScale = 0.84,
  autoplay = false,
  autoplayInterval = 4200,
  autoplayDirection = 'right',
  pauseOnHover = true,
  loop = true,
  showTitles = true,
  titlePosition = 'below',
  titleStyle = {},
  activeIndex: controlledActiveIndex,
  onActiveChange,
  onCardClick,
  decisions = {},
  onApproveMatch,
  onMarkException,
}) {
  const prefersReducedMotion = usePrefersReducedMotion();
  const viewportWidth = useViewportWidth();

  const [uncontrolledIndex, setUncontrolledIndex] = useState(0);
  const [detailOpen, setDetailOpen] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const dragStartX = useRef(null);
  const dragTriggered = useRef(false);

  const isControlled = controlledActiveIndex !== undefined;
  const count = items.length;

  const rawIndex = isControlled ? controlledActiveIndex : uncontrolledIndex;
  const activeIndex = count > 0 ? Math.max(0, Math.min(rawIndex, count - 1)) : 0;

  const setIndex = useCallback(
    (next) => {
      if (count === 0) return;
      let resolved = next;
      if (loop) {
        resolved = ((next % count) + count) % count;
      } else {
        resolved = Math.max(0, Math.min(next, count - 1));
      }
      if (!isControlled) {
        setUncontrolledIndex(resolved);
      }
      if (onActiveChange) {
        onActiveChange(resolved);
      }
    },
    [count, loop, isControlled, onActiveChange]
  );

  // Responsive dimensions down to 360px
  const responsive = useMemo(() => {
    if (viewportWidth < 480) {
      const w = Math.min(cardWidth, Math.max(250, viewportWidth - 80));
      return {
        width: w,
        height: Math.min(cardHeight, 236),
        gap: Math.min(gap, 16),
        maxSide: 1,
      };
    }
    if (viewportWidth < 768) {
      return {
        width: Math.min(cardWidth, 300),
        height: Math.min(cardHeight, 244),
        gap: Math.min(gap, 20),
        maxSide: 1,
      };
    }
    return {
      width: cardWidth,
      height: cardHeight,
      gap,
      maxSide: 2,
    };
  }, [viewportWidth, cardWidth, cardHeight, gap]);

  // Autoplay (explicitly disabled when prefers-reduced-motion or detail panel is open)
  useEffect(() => {
    if (!autoplay || prefersReducedMotion || count <= 1 || detailOpen) return undefined;
    if (pauseOnHover && isHovered) return undefined;

    const step = autoplayDirection === 'left' ? -1 : 1;
    const timer = window.setInterval(() => {
      setIndex(activeIndex + step);
    }, autoplayInterval);

    return () => window.clearInterval(timer);
  }, [
    autoplay,
    autoplayInterval,
    autoplayDirection,
    pauseOnHover,
    isHovered,
    prefersReducedMotion,
    count,
    detailOpen,
    activeIndex,
    setIndex,
  ]);

  // Keyboard navigation on listbox and Escape to close detail panel
  useEffect(() => {
    const onGlobalKey = (e) => {
      if (e.key === 'Escape' && detailOpen) {
        setDetailOpen(false);
      }
    };
    window.addEventListener('keydown', onGlobalKey);
    return () => window.removeEventListener('keydown', onGlobalKey);
  }, [detailOpen]);

  const handleKeyDown = (e) => {
    if (count === 0) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setIndex(activeIndex + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setIndex(activeIndex - 1);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      setDetailOpen(true);
      if (onCardClick) onCardClick(items[activeIndex], activeIndex);
    } else if (e.key === 'Escape' && detailOpen) {
      e.preventDefault();
      setDetailOpen(false);
    }
  };

  // Pointer / touch swipe handlers
  const handlePointerDown = (e) => {
    dragStartX.current = e.clientX;
    dragTriggered.current = false;
  };

  const handlePointerMove = (e) => {
    if (dragStartX.current === null || dragTriggered.current) return;
    const delta = e.clientX - dragStartX.current;
    if (Math.abs(delta) > 42) {
      dragTriggered.current = true;
      setIndex(activeIndex + (delta < 0 ? 1 : -1));
    }
  };

  const handlePointerUp = () => {
    dragStartX.current = null;
  };

  const getRelativeOffset = (index) => {
    let diff = index - activeIndex;
    if (loop && count > 2) {
      if (diff > count / 2) diff -= count;
      if (diff < -count / 2) diff += count;
    }
    return diff;
  };

  const handleCardSelect = (index, item) => {
    if (dragTriggered.current) return;
    if (index === activeIndex) {
      setDetailOpen((prev) => !prev);
      if (onCardClick) onCardClick(item, index);
    } else {
      setIndex(index);
      setDetailOpen(false);
    }
  };

  if (count === 0) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-10 text-center">
        <p className="text-sm font-medium text-[var(--text-primary)]">No exception cards to review</p>
        <p className="text-xs text-[var(--text-muted)] mt-1">
          Run reconciliation or generate a new batch to populate review items.
        </p>
      </div>
    );
  }

  const activeItem = items[activeIndex];
  const activeTitle = activeItem
    ? `${activeItem.transaction_id} · ${activeItem.ledger_vendor || 'Unknown vendor'}`
    : '';

  const customTitleInlineStyle = {
    fontFamily: titleStyle.font || undefined,
    fontSize: titleStyle.size || undefined,
    fontWeight: titleStyle.weight || undefined,
    color: titleStyle.color || undefined,
  };

  return (
    <section
      className="rounded-2xl border border-[var(--border)] bg-[var(--bg-surface)] p-5 sm:p-8"
      aria-label="Exception Review Coverflow"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">
            Exception review deck
          </h3>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Select a side card to focus, or click the center card (Enter) to compare all three sources.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIndex(activeIndex - 1)}
            disabled={!loop && activeIndex === 0}
            className="px-3.5 py-1.5 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 transition-colors focus-ring"
          >
            Previous
          </button>
          <span className="text-xs font-medium text-[var(--text-muted)] tabular-nums px-2">
            {activeIndex + 1} / {count}
          </span>
          <button
            type="button"
            onClick={() => setIndex(activeIndex + 1)}
            disabled={!loop && activeIndex === count - 1}
            className="px-3.5 py-1.5 rounded-full border border-[var(--border)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-hover)] disabled:opacity-40 transition-colors focus-ring"
          >
            Next
          </button>
        </div>
      </div>

      {showTitles && titlePosition === 'above' && (
        <div
          className="text-center text-sm font-semibold text-[var(--text-primary)] mb-3"
          style={customTitleInlineStyle}
        >
          {activeTitle}
        </div>
      )}

      {/* 3D Stage */}
      <div
        role="listbox"
        aria-label="Exception cards"
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          handlePointerUp();
        }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className="coverflow-stage focus-ring rounded-xl"
        style={{
          height: `${responsive.height + 36}px`,
          perspective: prefersReducedMotion ? 'none' : `${perspective}px`,
        }}
      >
        <div
          className="coverflow-track"
          style={{ height: `${responsive.height + 36}px` }}
        >
          {items.map((item, index) => {
            const offset = getRelativeOffset(index);
            const absOffset = Math.abs(offset);
            const isActive = offset === 0;
            const isVisible = prefersReducedMotion
              ? isActive
              : absOffset <= responsive.maxSide;

            if (!isVisible) return null;

            const stepX = responsive.width * 0.66 + responsive.gap;
            const translateX = offset * stepX;
            const translateZ = isActive ? 0 : -absOffset * depthOffset;
            const rotateY = isActive ? 0 : offset > 0 ? -tilt : tilt;
            const scale = isActive ? 1 : Math.pow(sideScale, absOffset);
            const opacity = isActive ? 1 : Math.max(0.45, 1 - absOffset * 0.28);

            const transformValue = prefersReducedMotion
              ? 'translate(-50%, -50%)'
              : `translate(-50%, -50%) translate3d(${translateX}px, 0px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;

            const decision = decisions[item.transaction_id];

            return (
              <div
                key={item.transaction_id || index}
                role="option"
                aria-selected={isActive}
                tabIndex={isActive ? 0 : -1}
                onClick={() => handleCardSelect(index, item)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleCardSelect(index, item);
                  }
                }}
                className={`coverflow-card focus-ring cursor-pointer rounded-2xl border bg-[var(--bg-surface)] p-5 flex flex-col justify-between ${
                  prefersReducedMotion ? 'coverflow-card--reduced' : ''
                } ${
                  isActive
                    ? 'border-[var(--accent)]'
                    : 'border-[var(--border)] hover:border-[var(--border-strong)]'
                }`}
                style={{
                  width: `${responsive.width}px`,
                  height: `${responsive.height}px`,
                  transform: transformValue,
                  opacity,
                  zIndex: 20 - absOffset,
                }}
              >
                {renderCard ? (
                  renderCard(item, { isActive, index, decision })
                ) : (
                  <>
                    {/* Top row: Reference & Status */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] tabular-nums">
                          {item.transaction_id}
                        </span>
                        <h4 className="text-base font-semibold text-[var(--text-primary)] truncate mt-0.5">
                          {item.ledger_vendor || 'Unknown vendor'}
                        </h4>
                      </div>
                      <StatusBadge status={item.status} decision={decision} />
                    </div>

                    {/* Middle: Ledger vs Bank + Difference */}
                    <div className="grid grid-cols-3 gap-2 py-3 my-2 border-y border-[var(--border)]">
                      <div>
                        <p className="text-[11px] text-[var(--text-muted)]">Ledger</p>
                        <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                          {formatMoney(item.ledger_amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-[11px] text-[var(--text-muted)]">Bank</p>
                        <p className="text-sm font-semibold text-[var(--text-primary)] tabular-nums mt-0.5">
                          {formatMoney(item.bank_amount)}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-[var(--text-muted)]">Diff</p>
                        <p
                          className="text-sm font-semibold tabular-nums mt-0.5"
                          style={{ color: 'var(--status-review)' }}
                        >
                          {formatDifference(item)}
                        </p>
                      </div>
                    </div>

                    {/* Bottom: One-sentence reason + Confidence */}
                    <div className="flex items-end justify-between gap-3">
                      <p className="text-xs text-[var(--text-secondary)] leading-relaxed line-clamp-2">
                        {getOneSentenceReason(item)}
                      </p>
                      <div className="text-right shrink-0">
                        <span className="block text-[10px] uppercase tracking-wider text-[var(--text-muted)]">
                          Conf.
                        </span>
                        <span className="text-sm font-semibold text-[var(--text-primary)] tabular-nums">
                          {item.confidence != null ? `${Number(item.confidence).toFixed(0)}%` : '—'}
                        </span>
                      </div>
                    </div>

                    {showTitles && titlePosition === 'overlay' && isActive && (
                      <div
                        className="mt-2 pt-2 border-t border-[var(--border)] text-xs font-medium text-[var(--text-muted)] truncate"
                        style={customTitleInlineStyle}
                      >
                        {item.ledger_date} · Click card for 3-source audit
                      </div>
                    )}
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {showTitles && titlePosition === 'below' && (
        <div
          className="text-center text-xs font-medium text-[var(--text-secondary)] mt-2"
          style={customTitleInlineStyle}
        >
          {activeTitle} — {detailOpen ? 'Showing 3-source comparison' : 'Click center card to inspect sources'}
        </div>
      )}

      {/* Numbered pagination below */}
      <div className="mt-4 flex flex-wrap items-center justify-center gap-1.5" aria-label="Card pagination">
        {items.map((item, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <button
              key={item.transaction_id || idx}
              type="button"
              onClick={() => {
                setIndex(idx);
                setDetailOpen(false);
              }}
              aria-label={`Go to card ${idx + 1}: ${item.transaction_id}`}
              aria-current={isCurrent ? 'true' : undefined}
              className={`min-w-[28px] h-7 px-2 rounded-full text-xs font-semibold tabular-nums border transition-colors focus-ring ${
                isCurrent
                  ? 'bg-[var(--accent)] text-[var(--text-on-accent)] border-[var(--accent)]'
                  : 'bg-[var(--bg-page)] text-[var(--text-secondary)] border-[var(--border)] hover:bg-[var(--bg-hover)]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>

      {/* Three-Source Detail Panel when center card is clicked or Enter pressed */}
      {detailOpen && activeItem && (
        <div
          role="region"
          aria-label={`Three-source comparison for ${activeItem.transaction_id}`}
          className="mt-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-page)] p-5 sm:p-6"
        >
          <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-[var(--border)]">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold uppercase tracking-wider text-[var(--accent)] tabular-nums">
                  {activeItem.transaction_id}
                </span>
                <StatusBadge
                  status={activeItem.status}
                  decision={decisions[activeItem.transaction_id]}
                />
                <span className="text-xs text-[var(--text-muted)] tabular-nums">
                  Confidence {activeItem.confidence != null ? `${Number(activeItem.confidence).toFixed(1)}%` : '—'}
                </span>
              </div>
              <h4 className="text-lg font-semibold text-[var(--text-primary)] mt-1">
                {activeItem.ledger_vendor}
              </h4>
              <p className="text-xs text-[var(--text-secondary)] mt-1">
                {getOneSentenceReason(activeItem)}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setDetailOpen(false)}
              className="px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg-surface)] text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] focus-ring"
            >
              Close detail
            </button>
          </div>

          {/* 3-Source Comparison Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-5">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                1. Internal ledger
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Vendor</dt>
                  <dd className="font-medium text-[var(--text-primary)] text-right">
                    {activeItem.ledger_vendor || '—'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Amount</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatMoney(activeItem.ledger_amount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Date</dt>
                  <dd className="text-[var(--text-secondary)] tabular-nums">
                    {activeItem.ledger_date || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                2. Bank statement
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Description</dt>
                  <dd className="font-medium text-[var(--text-primary)] text-right">
                    {activeItem.bank_vendor || 'Missing record'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Amount</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatMoney(activeItem.bank_amount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Date</dt>
                  <dd className="text-[var(--text-secondary)] tabular-nums">
                    {activeItem.bank_date || '—'}
                  </dd>
                </div>
              </dl>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--bg-surface)] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                3. Payment gateway
              </p>
              <dl className="mt-3 space-y-2 text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Merchant</dt>
                  <dd className="font-medium text-[var(--text-primary)] text-right">
                    {activeItem.gateway_merchant || 'Not settled'}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Net amount</dt>
                  <dd className="font-semibold text-[var(--text-primary)] tabular-nums">
                    {formatMoney(activeItem.gateway_net_amount)}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Settlement date</dt>
                  <dd className="text-[var(--text-secondary)] tabular-nums">
                    {activeItem.gateway_settlement_date || '—'}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--border)]">
            <span className="text-xs text-[var(--text-muted)]">
              Controller action for {activeItem.transaction_id}:
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => onApproveMatch && onApproveMatch(activeItem)}
                className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors focus-ring"
                style={{
                  color: 'var(--status-matched)',
                  backgroundColor: 'var(--status-matched-bg)',
                  borderColor: 'var(--status-matched-border)',
                }}
              >
                Approve match
              </button>
              <button
                type="button"
                onClick={() => onMarkException && onMarkException(activeItem)}
                className="px-4 py-2 rounded-full text-xs font-semibold border transition-colors focus-ring"
                style={{
                  color: 'var(--status-exception)',
                  backgroundColor: 'var(--status-exception-bg)',
                  borderColor: 'var(--status-exception-border)',
                }}
              >
                Mark as exception
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
