export default function PostFormWordPressCategories({
    isWpSelected,
    isWpSecondarySelected,
    wpCategoryId,
    wpSecondaryCategoryId,
    wpCategories = [],
    wpSecondaryCategories = [],
    onChangeWpCategory,
    onChangeWpSecondaryCategory,
}) {
    if (!isWpSelected && !isWpSecondarySelected) {
        return null;
    }

    return (
        <div className="flex flex-col sm:flex-row gap-4 pt-2 border-t border-slate-100">
            {isWpSelected && (
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">
                        หมวดหมู่ข่าว Web 1 (รับสมัครงาน)
                    </label>
                    <select
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        value={wpCategoryId || ''}
                        onChange={(e) => onChangeWpCategory(e.target.value)}
                    >
                        <option value="">-- ไม่ระบุหมวดหมู่ --</option>
                        {wpCategories && wpCategories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
            )}
            {isWpSecondarySelected && (
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700">
                        หมวดหมู่ข่าว Web 2 (ข่าวทั่วไป)
                    </label>
                    <select
                        className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        value={wpSecondaryCategoryId || ''}
                        onChange={(e) => onChangeWpSecondaryCategory(e.target.value)}
                    >
                        <option value="">-- ไม่ระบุหมวดหมู่ --</option>
                        {wpSecondaryCategories && wpSecondaryCategories.map((c) => (
                            <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                    </select>
                </div>
            )}
        </div>
    );
}
