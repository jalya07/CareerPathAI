import { useTranslation } from 'react-i18next';

export const formatAzn = (n) => new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 }).format(n);

/** Цена курса текстом: «Pulsuz», «170 AZN» или «100.3 AZN / ay» */
export function priceLabel(course, t) {
    if (course.isFree) return t('learning.free');
    if (course.pricingType === 'Monthly') return `${formatAzn(course.priceAzn)} AZN / ${t('learning.month')}`;
    return `${formatAzn(course.priceAzn)} AZN`;
}

export default function CourseCard({ course: c }) {
    const { t } = useTranslation();

    return (
        <a className="card course-card" href={c.url} target="_blank" rel="noopener noreferrer">
            <div className="course-pic">
                <span>{c.provider}</span>
                <em className="tag">{t(`learning.type_${c.type}`)}</em>
            </div>
            <b className="course-title">{c.title}</b>
            <span className="small">
        {c.isOnline ? t('learning.online') : c.city} · {t('learning.weeks', { count: c.durationWeeks })}
      </span>
            <div className="price-row">
        <span className={`tag ${c.isFree ? 'free-tag' : ''}`}>
          {c.isFree ? t('learning.freeTag') : t('learning.paidTag')}
        </span>
                <b>{priceLabel(c, t)}</b>
            </div>
            {c.pricingType === 'Monthly' && (
                <span className="small">{t('learning.totalEstimate', { total: formatAzn(c.totalCostAzn) })}</span>
            )}
            <div className="tags">
                {c.skills.slice(0, 3).map((s) => <span key={s} className="tag soft">{s}</span>)}
            </div>
        </a>
    );
}