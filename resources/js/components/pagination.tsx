// components/PaginationArabic.tsx
'use client';

import { Link } from '@inertiajs/react';
import React from 'react';

export interface PaginationMeta {
  current_page: number;
  last_page: number;
  per_page?: number;
  total?: number;
  from?: number | null;
  to?: number | null;
  prev_page_url?: string | null;
  next_page_url?: string | null;
  path?: string | null;
}

type Props = {
  meta: PaginationMeta;
  onPageChange?: (page: number) => void;
  buildUrl?: (page: number) => string;
  useInertia?: boolean;
  maxButtons?: number;
  rtl?: boolean;
  useArabicIndic?: boolean;
  prevLabel?: string;
  nextLabel?: string;
  summaryTemplate?: string;
  containerClass?: string;
  listClass?: string;
  buttonClass?: string;
  activeClass?: string;
  inactiveClass?: string;
  disabledClass?: string;
  ellipsisClass?: string;
  summaryClass?: string;
  pageLabelMap?: Record<number, { html?: string; text?: string }>;
  inertiaProps?: Record<string, any>;
  debug?: boolean;
};

function toArabicIndic(n: number | string) {
  const map: Record<string, string> = {
    '0': '٠',
    '1': '١',
    '2': '٢',
    '3': '٣',
    '4': '٤',
    '5': '٥',
    '6': '٦',
    '7': '٧',
    '8': '٨',
    '9': '٩',
  };
  return String(n).replace(/\d/g, (d) => map[d]);
}

function formatNumber(n: number, useArabicIndic?: boolean) {
  return useArabicIndic ? toArabicIndic(n) : String(n);
}

function range(start: number, end: number) {
  const out: number[] = [];
  for (let i = start; i <= end; i++) out.push(i);
  return out;
}

export default function PaginationArabic({
  meta,
  onPageChange,
  buildUrl,
  useInertia = true,
  maxButtons = 7,
  rtl = true,
  useArabicIndic = true,
  prevLabel = '‹ السابق',
  nextLabel = 'التالي ›',
  summaryTemplate = 'الصفحة {current} من {last}{items}',
  containerClass = 'flex items-center gap-3 flex-wrap',
  listClass = 'flex items-center gap-2',
  buttonClass = 'px-3 py-1 rounded-md text-sm border transition-all',
  activeClass = 'bg-primary text-white border-primary',
  inactiveClass = 'border-border hover:bg-primary/10 dark:hover:bg-primary/20',
  disabledClass = 'opacity-50 pointer-events-none',
  ellipsisClass = 'px-2 select-none',
  summaryClass = 'text-sm text-muted-foreground mr-2',
  pageLabelMap = {},
  inertiaProps = {},
  debug = false,
}: Props) {
  if (debug) console.log('PaginationArabic meta:', meta);

  const total = Math.max(1, Number(meta?.last_page || 1));
  const current = Math.max(1, Math.min(Number(meta?.current_page || 1), total));
  const maxBtns = Math.max(5, Math.floor(maxButtons));
  const siblings = Math.floor((maxBtns - 3) / 2);

  let start = Math.max(2, current - siblings);
  let end = Math.min(total - 1, current + siblings);

  const desiredVisible = Math.max(1, maxBtns - 2);
  let visibleCount = Math.max(0, end - start + 1);
  if (visibleCount < desiredVisible) {
    const need = desiredVisible - visibleCount;
    const canLeft = Math.max(0, start - 2);
    const pushLeft = Math.min(need, canLeft);
    start -= pushLeft;
    end = Math.min(total - 1, end + (need - pushLeft));
    visibleCount = Math.max(0, end - start + 1);
  }

  const pages: (number | 'ellipsis')[] = [];
  pages.push(1);
  if (start > 2) pages.push('ellipsis');
  if (total > 1) pages.push(...range(start, end));
  if (end < total - 1) pages.push('ellipsis');
  if (total > 1) pages.push(total);

  const prevHref =
    meta.prev_page_url ??
    (current > 1
      ? buildUrl
        ? buildUrl(current - 1)
        : `${meta.path ?? '?'}${meta.path && !meta.path.includes('?') ? '?' : '&'}page=${current - 1}`
      : null);
  const nextHref =
    meta.next_page_url ??
    (current < total
      ? buildUrl
        ? buildUrl(current + 1)
        : `${meta.path ?? '?'}${meta.path && !meta.path.includes('?') ? '?' : '&'}page=${current + 1}`
      : null);

  // ---------- هنا التعديل الآمن للنوع ----------
  // نستخدم نوع aria-current الموجود ضمن تعريفات React لتوافق تام
  const renderAnchorOrInertia = (
    href: string,
    labelHtml?: string | null,
    className = '',
    ariaCurrent?: React.HTMLAttributes<HTMLElement>['aria-current'],
  ) => {
    if (useInertia) {
      return (
        // Link من @inertiajs/react يقبل aria-current من نفس النوع الآن
        <Link href={href} className={className} {...inertiaProps} aria-current={ariaCurrent}>
          {labelHtml ? <span dangerouslySetInnerHTML={{ __html: labelHtml }} /> : null}
        </Link>
      );
    }
    return (
      <a href={href} className={className} aria-current={ariaCurrent}>
        {labelHtml ? <span dangerouslySetInnerHTML={{ __html: labelHtml }} /> : null}
      </a>
    );
  };

  const handleClientNavigate = (page: number) => {
    if (!onPageChange) return;
    if (page === current) return;
    onPageChange(page);
  };

  const btn = (p: number) => {
    const isActive = p === current;
    const labelInfo = pageLabelMap?.[p];
    const labelHtml = labelInfo?.html ?? null;
    const labelText = labelInfo?.text ?? formatNumber(p, useArabicIndic);
    const classes = `${buttonClass} ${isActive ? activeClass : inactiveClass}`;

    if (onPageChange) {
      return (
        <button
          key={`btn-${p}`}
          type="button"
          className={classes}
          aria-current={isActive ? 'page' : undefined} // 'page' هنا يتطابق مع النوع
          onClick={(e) => {
            e.preventDefault();
            if (isActive) return;
            handleClientNavigate(p);
          }}
        >
          {labelHtml ? <span dangerouslySetInnerHTML={{ __html: labelHtml }} /> : labelText}
        </button>
      );
    }

    const href = buildUrl ? buildUrl(p) : meta.path ? `${meta.path}${meta.path.includes('?') ? '&' : '?'}page=${p}` : `?page=${p}`;
    return (
      <span key={`li-${p}`}>
        {renderAnchorOrInertia(href, labelHtml ?? labelText, classes, isActive ? 'page' : undefined)}
      </span>
    );
  };

  const prevElement = prevHref ? (
    renderAnchorOrInertia(prevHref, prevLabel, `${buttonClass} ${inactiveClass}`)
  ) : (
    <button type="button" disabled className={`${buttonClass} ${disabledClass}`} aria-disabled="true">
      {prevLabel}
    </button>
  );

  const nextElement = nextHref ? (
    renderAnchorOrInertia(nextHref, nextLabel, `${buttonClass} ${inactiveClass}`)
  ) : (
    <button type="button" disabled className={`${buttonClass} ${disabledClass}`} aria-disabled="true">
      {nextLabel}
    </button>
  );

  const itemsPart = typeof meta.total !== 'undefined' ? ` — ${formatNumber(meta.total, useArabicIndic)} عنصر` : '';
  const summary = summaryTemplate
    .replace('{current}', formatNumber(current, useArabicIndic))
    .replace('{last}', formatNumber(total, useArabicIndic))
    .replace('{items}', itemsPart);

  return (
    <nav aria-label="صفحات" dir={rtl ? 'rtl' : 'ltr'} className={containerClass}>
      <div>{prevElement}</div>

      <ul className={listClass} style={{ listStyle: 'none', margin: 0, padding: 0 }}>
        {pages.map((p, i) =>
          p === 'ellipsis' ? (
            <li key={`ell-${i}`} className={ellipsisClass}>
              …
            </li>
          ) : (
            <li key={`pg-${p}`}>{btn(p as number)}</li>
          ),
        )}
      </ul>

      <div>{nextElement}</div>

      <div className={summaryClass} aria-live="polite">
        {summary}
      </div>
    </nav>
  );
}
