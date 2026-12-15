import { FacebookIcon, WordPressIcon } from '@/Components/ChannelIcons';

export default function PostFormChannelSelector({
    isWpSelected,
    isWpSecondarySelected,
    isFbSelected,
    isFacebookReplacement = false,
    onChange,
    error,
}) {
    return (
        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">ช่องทางเผยแพร่</label>
            <div className="flex flex-wrap gap-4 bg-gray-50 px-3 py-2 rounded-md border border-gray-200">
                <label className="inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        value="wordpress"
                        checked={isWpSelected}
                        disabled={Boolean(isFacebookReplacement)}
                        onChange={onChange}
                        className="rounded border-gray-300 text-[#000080] shadow-sm focus:ring-[#000080] w-4 h-4"
                    />
                    <WordPressIcon className="h-4 w-4 ml-2 mr-1 text-[#21759B]" />
                    <span className="text-sm font-medium text-slate-800">WordPress Web 1</span>
                </label>
                <label className="inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        value="wordpress_secondary"
                        checked={isWpSecondarySelected}
                        disabled={Boolean(isFacebookReplacement)}
                        onChange={onChange}
                        className="rounded border-gray-300 text-[#000080] shadow-sm focus:ring-[#000080] w-4 h-4"
                    />
                    <WordPressIcon className="h-4 w-4 ml-2 mr-1 text-[#21759B]" />
                    <span className="text-sm font-medium text-slate-800">WordPress Web 2</span>
                </label>
                <label className="inline-flex items-center cursor-pointer">
                    <input
                        type="checkbox"
                        value="facebook"
                        checked={isFbSelected}
                        disabled={Boolean(isFacebookReplacement)}
                        onChange={onChange}
                        className="rounded border-gray-300 text-[#000080] shadow-sm focus:ring-[#000080] w-4 h-4"
                    />
                    <FacebookIcon className="h-4 w-4 ml-2 mr-1 text-[#1877F2]" />
                    <span className="text-sm font-medium text-slate-800">Facebook</span>
                </label>
            </div>
            {isFacebookReplacement && (
                <p className="mt-1 text-xs text-blue-700">โพสต์นี้เผยแพร่เฉพาะ Facebook เพื่อไม่สร้างข่าว WordPress ซ้ำ</p>
            )}
            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
        </div>
    );
}
