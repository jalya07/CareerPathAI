import { useTranslation } from 'react-i18next';

export default function ComingSoon({ titleKey }) {
    const { t } = useTranslation();
    return (
        <div className="page-title">
            <h1>{t(titleKey)}</h1>
            <p>{t('common.comingSoon')}</p>
        </div>
    );
}